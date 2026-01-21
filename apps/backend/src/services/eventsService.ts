import { createHash } from 'node:crypto';
import { prisma } from '@config/db-client';
import logger from '@config/logger';
import {
	EventVisibility,
	EventStatus,
	InvitationStatus,
	NotificationType,
	NotificationsVerb,
} from '@flow/shared/enums';
import { EVENT_ERRORS, USER_ERRORS, OPERATION_ERRORS, VALIDATION_ERRORS } from '@constants/messages';
import type { CreateEventRequestBody, UpdateEventRequestBody } from '@flow/shared/requests';
import type {
	EventResponse,
	GetHostedEventsResponse,
	GetEventDetailsResponse,
	DeleteEventResponse,
	GetUpcomingEventsResponse,
	GetUserCalendarResponse,
	GetPastEventsResponse,
	GetActiveEventsResponse,
	GetNextEventDateResponse,
	GetMonthlySummaryResponse,
	GetBasicEventInfoResponse,
} from '@flow/shared/responses';
import type { WeatherData } from '@flow/shared/entities';
import { weatherService } from './weatherService';
import { openaiService } from './openaiService';
import { calculatePagination, getUtcNow, convertToUtc, isNullOrUndefined, encodeCursor } from '@utilities';
import { eventPhotosService } from './eventPhotosService';
import { DateTime } from 'luxon';
import { parseFlowRenderLocalesResponse } from '@src/schemas/openai.schema';

export class EventsService {
	async createEvent(userId: string, eventData: CreateEventRequestBody): Promise<EventResponse> {
		try {
			const {
				title,
				description,
				startDateUtc,
				endDateUtc,
				locationPlace,
				locationDetails,
				visibility = EventVisibility.PRIVATE,
				timezone,
				eventType,
			} = eventData;

			if (!title.trim()) {
				logger.debug('Event creation failed: empty title', { userId });
				return {
					success: false,
					error: EVENT_ERRORS.TITLE_REQUIRED,
				};
			}
			if (title.trim().length > 100) {
				logger.debug('Event creation failed: title too long', {
					userId,
					titleLength: title.trim().length,
				});
				return {
					success: false,
					error: EVENT_ERRORS.TITLE_TOO_LONG,
				};
			}

			const startDateTime = DateTime.fromISO(startDateUtc);
			if (!startDateTime.isValid) {
				return {
					success: false,
					error: VALIDATION_ERRORS.INVALID_START_DATE_FORMAT,
				};
			}
			const startDateObj = startDateTime.toJSDate();

			if (convertToUtc(startDateTime, timezone) < getUtcNow()) {
				logger.debug('Event creation failed: past start date', {
					userId,
					startDateUtc,
				});
				return {
					success: false,
					error: EVENT_ERRORS.START_DATE_FUTURE,
				};
			}

			const endDateTime = DateTime.fromISO(endDateUtc);

			if (!endDateTime.isValid) {
				return {
					success: false,
					error: VALIDATION_ERRORS.INVALID_END_DATE_FORMAT,
				};
			}

			const endDateObj = endDateTime.toJSDate();

			if (endDateTime.toJSDate() <= startDateObj) {
				return {
					success: false,
					error: EVENT_ERRORS.END_DATE_AFTER_START,
				};
			}

			// Validate locationPlace object
			if (!locationPlace?.id || !locationPlace.displayName) {
				return {
					success: false,
					error: EVENT_ERRORS.LOCATION_PLACE_REQUIRED,
				};
			}

			const user = await prisma.user.findUnique({
				where: { id: userId },
			});

			if (!user) {
				logger.warn('Event creation attempted by non-existent user', {
					userId,
				});
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			if (!timezone) {
				return {
					success: false,
					error: EVENT_ERRORS.TIMEZONE_REQUIRED,
				};
			}

			// Classify the event using AI if eventType is not provided
			const classifiedEventType =
				eventType ?? (await openaiService.classifyEvent(title.trim(), startDateObj, description?.trim()));

			// Upsert LocationPlace (insert if new, update if exists)
			await prisma.locationPlace.upsert({
				where: { id: locationPlace.id },
				update: {
					displayName: locationPlace.displayName,
					formattedAddress: locationPlace.formattedAddress || null,
					shortFormattedAddress: locationPlace.shortFormattedAddress || null,
					latitude: locationPlace.latitude,
					longitude: locationPlace.longitude,
					city: locationPlace.city || null,
					state: locationPlace.state || null,
					country: locationPlace.country || '',
					countryCode: locationPlace.countryCode || '',
					neighborhood: locationPlace.neighborhood || null,
					placeTypes: locationPlace.placeTypes || [],
					primaryType: locationPlace.primaryType || null,
					updatedAtUtc: getUtcNow(),
				},
				create: {
					id: locationPlace.id,
					displayName: locationPlace.displayName,
					formattedAddress: locationPlace.formattedAddress || null,
					shortFormattedAddress: locationPlace.shortFormattedAddress || null,
					latitude: locationPlace.latitude,
					longitude: locationPlace.longitude,
					city: locationPlace.city || null,
					state: locationPlace.state || null,
					country: locationPlace.country || '',
					countryCode: locationPlace.countryCode || '',
					neighborhood: locationPlace.neighborhood || null,
					placeTypes: locationPlace.placeTypes || [],
					primaryType: locationPlace.primaryType || null,
				},
			});

			const event = await prisma.event.create({
				data: {
					title: title.trim(),
					description: description?.trim() ?? null,
					startDateUtc: startDateObj,
					endDateUtc: endDateObj,
					locationPlaceId: locationPlace.id,
					locationDetails: locationDetails?.trim() ?? null,
					eventType: classifiedEventType,
					visibility,
					status: EventStatus.UPCOMING,
					timezone: timezone,
					promptsGenerated: false,
					creatorId: userId,
					invitations: {
						create: {
							invitedUserId: userId,
							inviterUserId: userId,
							status: InvitationStatus.HOST,
							lastAttemptSentAtUtc: getUtcNow(),
							respondedAtUtc: getUtcNow(),
						},
					},
				},
				include: {
					locationPlace: true,
				},
			});

			logger.info('Event created successfully', {
				eventId: event.id,
				userId,
				title: event.title,
				locationPlaceId: event.locationPlaceId,
			});

			return {
				success: true,
				event: {
					id: event.id,
					title: event.title,
					description: event.description,
					startDateUtc: event.startDateUtc.toISOString(),
					endDateUtc: event.endDateUtc?.toISOString() ?? null,
					locationPlaceId: event.locationPlaceId,
					locationPlace: {
						id: event.locationPlace.id,
						displayName: event.locationPlace.displayName,
						formattedAddress: event.locationPlace.formattedAddress,
						shortFormattedAddress: event.locationPlace.shortFormattedAddress,
						latitude: Number(event.locationPlace.latitude),
						longitude: Number(event.locationPlace.longitude),
						city: event.locationPlace.city,
						state: event.locationPlace.state,
						country: event.locationPlace.country,
						countryCode: event.locationPlace.countryCode,
						neighborhood: event.locationPlace.neighborhood,
						placeTypes: event.locationPlace.placeTypes,
						primaryType: event.locationPlace.primaryType,
						fetchedAtUtc: event.locationPlace.fetchedAtUtc.toISOString(),
						updatedAtUtc: event.locationPlace.updatedAtUtc.toISOString(),
					},
					locationDetails: event.locationDetails,
					eventType: event.eventType,
					visibility: event.visibility as EventVisibility,
					status: event.status as EventStatus,
					timezone: event.timezone,
					promptsGenerated: event.promptsGenerated,
					creatorId: event.creatorId,
					createdAtUtc: event.createdAtUtc.toISOString(),
					updatedAtUtc: event.updatedAtUtc.toISOString(),
					deletedAtUtc: event.deletedAtUtc?.toISOString() ?? null,
				},
			};
		} catch (error: any) {
			logger.error('Error creating event', {
				error: error.message,
				userId,
				eventData,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_CREATE_EVENT,
			};
		}
	}

	async getEventDetails(eventId: string, requestingUserId: string): Promise<GetEventDetailsResponse> {
		try {
			const event = await prisma.event.findUnique({
				where: {
					id: eventId,
					deletedAtUtc: {
						equals: null,
					},
				},
				include: {
					locationPlace: true,
					creator: {
						select: {
							id: true,
							name: true,
							profilePhotoUrl: true,
						},
					},
					invitations: {
						select: {
							id: true,
							status: true,
							invitedUser: {
								select: {
									id: true,
									name: true,
									profilePhotoUrl: true,
									phoneNumber: true,
								},
							},
						},
						where: {
							revokedAtUtc: null,
						},
					},
					photoPromptInstances: {
						select: {
							id: true,
							scheduledAtUtc: true,
							userId: true,
							isShared: true,
							sharedWith: true,
							spec: {
								select: {
									id: true,
									specId: true,
									renders: {
										select: {
											locale: true,
											title: true,
											body: true,
											description: true,
										},
										where: {
											renderVersion: 1,
										},
									},
								},
							},
							user: {
								select: {
									id: true,
									language: true,
								},
							},
							eventPhotos: {
								select: {
									id: true,
									backImageUrl: true,
									backThumbnailUrl: true,
									frontImageUrl: true,
									frontThumbnailUrl: true,
									takenAtUtc: true,
									isDualCamera: true,
									photoPromptInstanceId: true,
									user: {
										select: {
											id: true,
											name: true,
											profilePhotoUrl: true,
										},
									},
								},
								orderBy: {
									takenAtUtc: 'asc',
								},
							},
						},
						where: {
							deletedAtUtc: null,
						},
						orderBy: {
							scheduledAtUtc: 'asc',
						},
					},
				},
			});

			if (!event) {
				return {
					success: false,
					error: EVENT_ERRORS.NOT_FOUND,
				};
			}

			let weather: WeatherData | null = null;

			// Calculate time until event
			const now = getUtcNow();
			const timeDifference = event.startDateUtc.getTime() - now.getTime();
			const daysLeft = Math.ceil(timeDifference / (1000 * 60 * 60 * 24));

			// Fetch weather if event has location and is within 30 days
			if (daysLeft >= 0 && daysLeft <= 30 && event.locationPlace) {
				// Only fetch weather if event is within 30 days (weather forecast limit)
				weather = await weatherService.getWeatherForEvent(
					eventId,
					event.locationPlaceId,
					Number(event.locationPlace.latitude),
					Number(event.locationPlace.longitude),
					daysLeft,
					convertToUtc(DateTime.fromJSDate(event.startDateUtc), event.timezone),
				);
			}

			// Build gallery data with denormalized structure
			const submissions: Array<any> = [];
			const photoPromptsMap = new Map<string, any>();

			// Get all accepted/host users for building assignedUsers
			const acceptedUsers = event.invitations
				.filter((inv) => inv.status === InvitationStatus.ACCEPTED || inv.status === InvitationStatus.HOST)
				.map((inv) => ({
					userId: inv.invitedUser.id,
					name: inv.invitedUser.name,
					profilePictureUrl: inv.invitedUser.profilePhotoUrl,
				}));

				const requestingUser = await prisma.user.findUnique({
				where: { id: requestingUserId },
				select: { language: true },
			});

			// Helper function to get user locale
			const getUserLocale = (language: string | null): string => {
				if (!language) return 'en';
				const normalized = language.toLowerCase().trim();
				return normalized.startsWith('es') ? 'es' : 'en';
			};

			const requestingUserLocale = getUserLocale(requestingUser?.language ?? null);

			// Process photoPromptInstances
			for (const instance of event.photoPromptInstances || []) {
				// Use the requesting user's locale (not the assigned user's locale)
				const userLocale = requestingUserLocale;
				let render = instance.spec.renders.find((r) => r.locale === userLocale);

				// If render not found for user's locale and locale is not 'en', try to render on-demand
				if (!render && userLocale !== 'en') {
					const newRender = await this.renderMissingLocale(
						eventId,
						instance.spec.specId,
						instance.spec.id,
						userLocale,
					);
					if (newRender) {
						render = newRender;
					}
				}

				// Fallback to 'en' if user's locale still not available
				render ??= instance.spec.renders.find((r) => r.locale === 'en');

				if (!render) {
					// Skip instances without any renders (shouldn't happen in production)
					logger.warn('No render found for PhotoPromptInstance', {
						eventId,
						instanceId: instance.id,
						specId: instance.spec.specId,
						userLocale,
					});
					continue;
				}

				// Build assigned users list (instance owner + sharedWith users)
				const assignedUserIds = new Set([instance.userId, ...(instance.sharedWith || [])]);
				const assignedUsers = acceptedUsers.filter((user) => assignedUserIds.has(user.userId));

				// Compute deterministic hash (exclude assignedUsers and hash itself to avoid order-only changes)
				const hashContent = JSON.stringify({
					id: instance.id,
					title: render.title,
					body: render.body,
					description: render.description,
					locale: render.locale,
					scheduledAt: instance.scheduledAtUtc.toISOString(),
				});
				const hash = createHash('sha256').update(hashContent).digest('hex');

				// Store prompt info
				photoPromptsMap.set(instance.id, {
					id: instance.id,
					title: render.title,
					body: render.body,
					description: render.description,
					locale: render.locale,
					hash,
					scheduledAt: instance.scheduledAtUtc.toISOString(),
					assignedUsers,
				});

				// Process submissions (eventPhotos)
				for (const photo of instance.eventPhotos || []) {
					submissions.push({
						id: photo.id,
						photoPromptId: instance.id,
						photoPromptTitle: render.title,
						photoPromptScheduledAt: instance.scheduledAtUtc.toISOString(),
						submittedBy: {
							userId: photo.user.id,
							name: photo.user.name,
							profilePictureUrl: photo.user.profilePhotoUrl,
						},
						submittedAt: photo.takenAtUtc.toISOString(),
						frontUrl: photo.frontImageUrl,
						rearUrl: photo.backImageUrl,
						thumbnailUrl: photo.backThumbnailUrl,
					});
				}
			}

			// Sort submissions chronologically
			submissions.sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime());

			// Convert photoPrompts map to array (already sorted by scheduledAtUtc from query)
			const photoPrompts = Array.from(photoPromptsMap.values());

			return {
				success: true,
				details: {
					id: event.id,
					title: event.title,
					description: event.description,
					startDateUtc: event.startDateUtc.toISOString(),
					endDateUtc: event.endDateUtc?.toISOString(),
					locationPlace: {
						displayName: event.locationPlace.displayName,
						latitude: Number(event.locationPlace.latitude),
						longitude: Number(event.locationPlace.longitude),
						city: event.locationPlace.city,
						state: event.locationPlace.state,
						country: event.locationPlace.country,
					},
					locationDetails: event.locationDetails,
					status: event.status as EventStatus,
					timezone: event.timezone,
					creator: event.creator,
					weather: weather ?? null,
				},
				gallery: {
					submissions,
					photoPrompts,
					totalPhotos: submissions.length,
					totalMissions: photoPrompts.length,
				},
				guests: {
					totalCount: event.invitations?.length,
					users: event.invitations?.map((invitation) => ({
						id: invitation.invitedUser.id,
						name: invitation.invitedUser.name,
						profilePhotoUrl: invitation.invitedUser.profilePhotoUrl,
						invitationStatus: invitation.status as InvitationStatus,
						invitationId: invitation.id,
						phoneNumber: invitation.invitedUser.phoneNumber,
					})),
				},
			};
		} catch (error: any) {
			logger.error('Error getting event details', {
				error: error.message,
				eventId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET_EVENT_DETAILS,
			};
		}
	}

	async getBasicEventInfo(eventId: string): Promise<GetBasicEventInfoResponse> {
		try {
			const event = await prisma.event.findUnique({
				where: {
					id: eventId,
					deletedAtUtc: {
						equals: null,
					},
				},
				select: {
					id: true,
					title: true,
					description: true,
					startDateUtc: true,
					endDateUtc: true,
					timezone: true,
					locationDetails: true,
					eventType: true,
					status: true,
					creatorId: true,
					locationPlace: true,
				},
			});

			if (!event) {
				return {
					success: false,
					error: EVENT_ERRORS.NOT_FOUND,
				};
			}

			logger.info('Basic event info retrieved successfully', {
				eventId,
			});

			return {
				success: true,
				basicInfo: {
					id: event.id,
					title: event.title,
					description: event.description,
					startDateUtc: event.startDateUtc.toISOString(),
					endDateUtc: event.endDateUtc?.toISOString() ?? null,
					timezone: event.timezone,
					locationPlace: {
						id: event.locationPlace.id,
						displayName: event.locationPlace.displayName,
						formattedAddress: event.locationPlace.formattedAddress,
						shortFormattedAddress: event.locationPlace.shortFormattedAddress,
						latitude: Number(event.locationPlace.latitude),
						longitude: Number(event.locationPlace.longitude),
						city: event.locationPlace.city,
						state: event.locationPlace.state,
						country: event.locationPlace.country,
						countryCode: event.locationPlace.countryCode,
						neighborhood: event.locationPlace.neighborhood,
						placeTypes: event.locationPlace.placeTypes,
						primaryType: event.locationPlace.primaryType,
						fetchedAtUtc: event.locationPlace.fetchedAtUtc.toISOString(),
						updatedAtUtc: event.locationPlace.updatedAtUtc.toISOString(),
					},
					locationDetails: event.locationDetails,
					eventType: event.eventType,
					status: event.status as EventStatus,
					creatorId: event.creatorId,
				},
			};
		} catch (error: any) {
			logger.error('Error getting basic event info', {
				error: error.message,
				eventId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET,
			};
		}
	}

	async getHostedEvents(
		userId: string,
		page: number = 1,
		pageSize: number = 10,
	): Promise<GetHostedEventsResponse> {
		try {
			// Get total count for pagination
			const total = await prisma.event.count({
				where: {
					creatorId: userId,
					deletedAtUtc: {
						equals: null,
					},
				},
			});

			// Calculate pagination
			const pagination = calculatePagination(page, pageSize, total);

			// Get events with pagination
			const events = await prisma.event.findMany({
				select: {
					id: true,
					title: true,
					startDateUtc: true,
					timezone: true,
					locationPlace: {
						select: {
							displayName: true,
						},
					},
					status: true,
					_count: {
						select: {
							eventPhotos: true,
							invitations: {
								where: {
									status: {
										notIn: ['DECLINED', 'PENDING'],
									},
								},
							},
						},
					},
				},
				where: { creatorId: userId, deletedAtUtc: { equals: null } },
				orderBy: { createdAtUtc: 'desc' },
				skip: pagination.skip,
				take: pagination.take,
			});

			return {
				success: true,
				events: events.map((event) => ({
					id: event.id,
					title: event.title,
					startDateUtc: event.startDateUtc.toISOString(),
					timezone: event.timezone,
					locationPlace: {
						displayName: event.locationPlace.displayName,
					},
					status: event.status as EventStatus,
					photosCount: event._count.eventPhotos,
					attendeesCount: event._count.invitations,
				})),
				pagination,
			};
		} catch (error: any) {
			logger.error('Error getting hosted events', {
				error: error.message,
				userId,
				page,
				pageSize,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET_USER_EVENTS,
			};
		}
	}

	async getUpcomingEvents(
		userId: string,
		cursor?: string,
		pageSize: number = 10,
	): Promise<GetUpcomingEventsResponse> {
		try {
			const QUERY_LIMIT = 50;
			const requestedPageSize = pageSize;

			// Get upcoming events through invitations (including HOST status)
			const invitations = await prisma.invitation.findMany({
				select: {
					id: true,
					status: true,
					event: {
						select: {
							id: true,
							title: true,
							startDateUtc: true,
							timezone: true,
							locationPlace: {
								select: {
									displayName: true,
								},
							},
							eventType: true,
							creatorId: true,
							_count: {
								select: {
									invitations: {
										where: {
											status: {
												not: InvitationStatus.DECLINED,
											},
											revokedAtUtc: null,
										},
									},
								},
							},
						},
					},
				},
				where: {
					invitedUserId: userId,
					status: { not: InvitationStatus.DECLINED },
					event: {
						status: EventStatus.UPCOMING,
						deletedAtUtc: null,
					},
					revokedAtUtc: null,
				},
				orderBy: [{ event: { startDateUtc: 'asc' } }, { id: 'asc' }],
				take: QUERY_LIMIT,
			});

			// Map events
			const allEvents = invitations.map((invitation) => ({
				id: invitation.event.id,
				title: invitation.event.title,
				startDateUtc: invitation.event.startDateUtc,
				timezone: invitation.event.timezone,
				locationPlace: invitation.event.locationPlace,
				eventType: invitation.event.eventType,
				attendeesCount: invitation.event._count.invitations,
				isAccepted:
					invitation.status === InvitationStatus.ACCEPTED || invitation.status === InvitationStatus.HOST,
			}));

			// Apply cursor pagination if provided
			let paginatedEvents = allEvents;
			if (cursor) {
				const decodedCursor = cursor;
				const cursorIndex = allEvents.findIndex((e) => e.id === decodedCursor);
				if (cursorIndex !== -1) {
					paginatedEvents = allEvents.slice(cursorIndex + 1);
				}
			}

			// Check if there are more items and slice to page size
			const hasNext = paginatedEvents.length > requestedPageSize;
			const events = hasNext ? paginatedEvents.slice(0, requestedPageSize) : paginatedEvents;

			// Generate next cursor
			let nextCursor: string | undefined;
			if (hasNext && events.length > 0) {
				const lastEvent = events.at(-1);
				nextCursor = encodeCursor(lastEvent!.id);
			}

			return {
				success: true,
				events: events.map((event) => ({
					id: event.id,
					title: event.title,
					startDateUtc: event.startDateUtc.toISOString(),
					timezone: event.timezone,
					locationPlace: event.locationPlace,
					eventType: event.eventType,
					attendeesCount: event.attendeesCount,
					isAccepted: event.isAccepted,
				})),
				pagination: {
					limit: requestedPageSize,
					nextCursor,
					hasNext,
					hasPrev: Boolean(cursor),
				},
			};
		} catch (error: any) {
			logger.error('Error getting upcoming events', {
				userId,
				cursor,
				pageSize,
				error: error.message,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET,
			};
		}
	}

	async getPastEvents(
		userId: string,
		cursor?: string,
		pageSize: number = 10,
	): Promise<GetPastEventsResponse> {
		try {
			const QUERY_LIMIT = 100;
			const requestedPageSize = pageSize;
			const now = getUtcNow();

			// Get past events through invitations (including HOST status)
			const invitations = await prisma.invitation.findMany({
				select: {
					id: true,
					status: true,
					event: {
						select: {
							id: true,
							title: true,
							endDateUtc: true,
							timezone: true,
							locationPlace: {
								select: {
									displayName: true,
								},
							},
							creator: {
								select: {
									id: true,
									name: true,
									username: true,
									profilePhotoUrl: true,
								},
							},
							invitations: {
								where: {
									status: { in: [InvitationStatus.ACCEPTED, InvitationStatus.HOST] },
								},
								select: {
									invitedUser: {
										select: {
											id: true,
											name: true,
											username: true,
											profilePhotoUrl: true,
										},
									},
								},
							},
							eventPhotos: {
								select: {
									frontImageUrl: true,
									backImageUrl: true,
									frontThumbnailUrl: true,
									backThumbnailUrl: true,
									isDualCamera: true,
									takenAtUtc: true,
								},
								orderBy: { takenAtUtc: 'asc' },
							},
						},
					},
				},
				where: {
					invitedUserId: userId,
					status: { in: [InvitationStatus.ACCEPTED, InvitationStatus.HOST] },
					event: {
						deletedAtUtc: null,
						status: { not: EventStatus.CANCELLED },
						OR: [{ endDateUtc: { lte: now } }, { status: EventStatus.COMPLETED }],
						userRemovals: {
							none: {
								userId: userId,
							},
						},
					},
				},
				orderBy: [{ event: { endDateUtc: 'desc' } }, { id: 'desc' }],
				take: QUERY_LIMIT,
			});

			// Filter out events without photos and convert to array
			const allEvents = invitations
				.map((invitation) => invitation.event)
				.filter((event) => event.eventPhotos.length > 0);

			// Apply cursor pagination if provided
			let paginatedEvents = allEvents;
			if (cursor) {
				const decodedCursor = cursor;
				const cursorIndex = allEvents.findIndex((e) => e.id === decodedCursor);
				if (cursorIndex !== -1) {
					paginatedEvents = allEvents.slice(cursorIndex + 1);
				}
			}

			// Check if there are more items and slice to page size
			const hasNext = paginatedEvents.length > requestedPageSize;
			const events = hasNext ? paginatedEvents.slice(0, requestedPageSize) : paginatedEvents;

			// Generate next cursor
			let nextCursor: string | undefined;
			if (hasNext && events.length > 0) {
				const lastEvent = events.at(-1);
				nextCursor = encodeCursor(lastEvent!.id);
			}

			// Transform to PastFeedEvent format
			const feedEvents = events.map((event) => {
				// Get all users from invitations (ACCEPTED and HOST)
				const users = event.invitations
					.map((inv: any) => ({
						id: inv.invitedUser.id,
						name: inv.invitedUser.name,
						username: inv.invitedUser.username,
						profilePhotoUrl: inv.invitedUser.profilePhotoUrl,
					}))
					.sort((a: any, b: any) => a.name.localeCompare(b.name));

				// Map event photos to pictures array
				const pictures = event.eventPhotos.map((photo: any) => ({
					frontImageUrl: photo.frontImageUrl,
					backImageUrl: photo.backImageUrl,
				}));

				return {
					id: event.id,
					title: event.title,
					finalizedAtUtc: event.endDateUtc.toISOString(),
					locationPlace: {
						displayName: event.locationPlace.displayName,
					},
					users,
					pictures,
					participantsCount: users.length,
				};
			});

			logger.info('Past events retrieved successfully', {
				userId,
				eventsCount: feedEvents.length,
				hasNext,
			});

			return {
				success: true,
				events: feedEvents,
				pagination: {
					limit: requestedPageSize,
					nextCursor,
					hasNext,
					hasPrev: Boolean(cursor),
				},
			};
		} catch (error: any) {
			logger.error('Error fetching past events', {
				error: error.message,
				userId,
				cursor,
				pageSize,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			};
		}
	}

	async getActiveEvents(userId: string): Promise<GetActiveEventsResponse> {
		try {
			// Get active events through invitations (including HOST status)
			const invitations = await prisma.invitation.findMany({
				select: {
					id: true,
					event: {
						select: {
							id: true,
							title: true,
							eventType: true,
							startDateUtc: true,
							timezone: true,
							creatorId: true,
							locationPlace: {
								select: {
									displayName: true,
									city: true,
								},
							},
							invitations: {
								where: {
									status: { in: [InvitationStatus.ACCEPTED, InvitationStatus.HOST] },
								},
								select: {
									invitedUser: {
										select: {
											id: true,
											profilePhotoUrl: true,
										},
									},
								},
							},
							_count: {
								select: {
									photoPromptInstances: {
										where: {
											deletedAtUtc: null,
										},
									},
								},
							},
						},
					},
				},
				where: {
					invitedUserId: userId,
					status: { in: [InvitationStatus.ACCEPTED, InvitationStatus.HOST] },
					event: {
						status: EventStatus.ACTIVE,
						deletedAtUtc: null,
					},
				},
			});

			// Convert to array and sort by startDateUtc ascending
			const allEvents = invitations
				.map((invitation) => invitation.event)
				.sort((a, b) => {
					return a.startDateUtc.getTime() - b.startDateUtc.getTime();
				});

			// Transform to ActiveEvent format
			const activeEvents = allEvents.map((event: any) => {
				// Collect all attendee profile pictures (excluding requesting user)
				const attendeeProfilePictures: string[] = [];

				for (const invitation of event.invitations) {
					if (invitation.invitedUser.id !== userId && invitation.invitedUser.profilePhotoUrl) {
						attendeeProfilePictures.push(invitation.invitedUser.profilePhotoUrl);
					}
				}

				return {
					id: event.id,
					title: event.title,
					eventType: event.eventType,
					startDateUtc: event.startDateUtc.toISOString(),
					timezone: event.timezone,
					locationPlace: {
						displayName: event.locationPlace.displayName,
						city: event.locationPlace.city,
					},
					attendeeProfilePictures,
					photoPromptsCount: event._count.photoPromptInstances,
				};
			});

			logger.info('Active events retrieved successfully', {
				userId,
				eventsCount: activeEvents.length,
			});

			return {
				success: true,
				events: activeEvents,
			};
		} catch (error: any) {
			logger.error('Error getting active events', {
				error: error.message,
				userId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET,
			};
		}
	}

	async updateEvent(
		eventId: string,
		userId: string,
		dataToUpdate: UpdateEventRequestBody,
	): Promise<EventResponse> {
		try {
			// First, verify the event exists and the user is the creator
			const existingEvent = await prisma.event.findUnique({
				where: { id: eventId },
			});

			// Validate and process the update data
			const validFieldsToUpdate: any = {};

			if (!existingEvent) {
				logger.debug('Update attempted on non-existent event', {
					eventId,
					userId,
				});
				return {
					success: false,
					error: EVENT_ERRORS.NOT_FOUND,
				};
			}

			if (existingEvent.creatorId !== userId) {
				logger.warn('Non-creator attempted to update event', {
					eventId,
					userId,
					actualCreatorId: existingEvent.creatorId,
				});
				return {
					success: false,
					error: EVENT_ERRORS.NOT_AUTHORIZED,
				};
			}

			if (existingEvent.status === EventStatus.COMPLETED) {
				logger.warn('Attempted to update COMPLETED event', {
					eventId,
					userId,
					status: existingEvent.status,
				});
				return {
					success: false,
					error: 'Cannot update COMPLETED events',
				};
			}

			const notificationFields: string[] = [];
			const shouldNotify =
				existingEvent.status === EventStatus.UPCOMING || existingEvent.status === EventStatus.ACTIVE;

			// Status update
			if (!isNullOrUndefined(dataToUpdate?.status) && existingEvent?.status !== dataToUpdate?.status) {
				this.validateStatusToUpdateEvent(dataToUpdate.status, existingEvent, userId);
				validFieldsToUpdate.status = dataToUpdate.status;
			}

			// Title update
			if (!isNullOrUndefined(dataToUpdate?.title)) {
				this.validateTitleToUpdateEvent(dataToUpdate.title, existingEvent, userId);
				const newTitle = dataToUpdate.title.trim();
				if (existingEvent?.title !== newTitle) validFieldsToUpdate.title = newTitle;
			}

			// Description update
			if (!isNullOrUndefined(dataToUpdate?.description)) {
				const newDescription = dataToUpdate.description.trim();
				if (existingEvent?.description !== newDescription) {
					validFieldsToUpdate.description = newDescription;
				}
			}

			// Date update
			if (dataToUpdate?.startDateUtc || dataToUpdate?.endDateUtc) {
				const areBothDatesUpdated = Boolean(dataToUpdate?.startDateUtc && dataToUpdate?.endDateUtc);

				if (!isNullOrUndefined(dataToUpdate?.startDateUtc) && existingEvent.status === EventStatus.ACTIVE) {
					logger.warn('Attempted to change start date for ACTIVE event', {
						eventId,
						userId,
						status: existingEvent.status,
					});
					return {
						success: false,
						error: 'Cannot change start date for active events',
					};
				}

				if (!isNullOrUndefined(dataToUpdate?.startDateUtc)) {
					const newStartDate = new Date(dataToUpdate.startDateUtc);
					if (existingEvent?.startDateUtc?.getTime() !== newStartDate.getTime()) {
						this.validateStartDateToUpdateEvent(newStartDate, existingEvent, areBothDatesUpdated);
						validFieldsToUpdate.startDateUtc = newStartDate;
					}
				}
				if (!isNullOrUndefined(dataToUpdate?.endDateUtc)) {
					const newEndDate = new Date(dataToUpdate.endDateUtc);
					const startDateUtc = validFieldsToUpdate?.startDateUtc
						? validFieldsToUpdate.startDateUtc
						: existingEvent.startDateUtc;

					if (existingEvent?.endDateUtc?.getTime() !== newEndDate.getTime()) {
						validFieldsToUpdate.endDateUtc = newEndDate;
						this.validateEndDateToUpdateEvent(newEndDate, existingEvent, startDateUtc);
					}
				}
				if (shouldNotify && (validFieldsToUpdate?.startDateUtc || validFieldsToUpdate?.endDateUtc)) {
					notificationFields.push('date');
				}
			}

			// Location update
			if (dataToUpdate?.locationPlace) {
				// Validate locationPlace object
				if (!dataToUpdate.locationPlace.id || !dataToUpdate.locationPlace.displayName) {
					return {
						success: false,
						error: EVENT_ERRORS.LOCATION_PLACE_REQUIRED,
					};
				}

				// Check if location has actually changed
				if (dataToUpdate.locationPlace.id !== existingEvent.locationPlaceId) {
					// Upsert LocationPlace (insert if new, update if exists)
					await prisma.locationPlace.upsert({
						where: { id: dataToUpdate.locationPlace.id },
						update: {
							displayName: dataToUpdate.locationPlace.displayName,
							formattedAddress: dataToUpdate.locationPlace.formattedAddress || null,
							shortFormattedAddress: dataToUpdate.locationPlace.shortFormattedAddress || null,
							latitude: dataToUpdate.locationPlace.latitude,
							longitude: dataToUpdate.locationPlace.longitude,
							city: dataToUpdate.locationPlace.city || null,
							state: dataToUpdate.locationPlace.state || null,
							country: dataToUpdate.locationPlace.country || '',
							countryCode: dataToUpdate.locationPlace.countryCode || '',
							neighborhood: dataToUpdate.locationPlace.neighborhood || null,
							placeTypes: dataToUpdate.locationPlace.placeTypes || [],
							primaryType: dataToUpdate.locationPlace.primaryType || null,
							updatedAtUtc: getUtcNow(),
						},
						create: {
							id: dataToUpdate.locationPlace.id,
							displayName: dataToUpdate.locationPlace.displayName,
							formattedAddress: dataToUpdate.locationPlace.formattedAddress || null,
							shortFormattedAddress: dataToUpdate.locationPlace.shortFormattedAddress || null,
							latitude: dataToUpdate.locationPlace.latitude,
							longitude: dataToUpdate.locationPlace.longitude,
							city: dataToUpdate.locationPlace.city || null,
							state: dataToUpdate.locationPlace.state || null,
							country: dataToUpdate.locationPlace.country || '',
							countryCode: dataToUpdate.locationPlace.countryCode || '',
							neighborhood: dataToUpdate.locationPlace.neighborhood || null,
							placeTypes: dataToUpdate.locationPlace.placeTypes || [],
							primaryType: dataToUpdate.locationPlace.primaryType || null,
						},
					});

					validFieldsToUpdate.locationPlaceId = dataToUpdate.locationPlace.id;
					if (shouldNotify) notificationFields.push('location');
				}
			}

			if (!isNullOrUndefined(dataToUpdate?.locationDetails)) {
				const newLocationDetails = dataToUpdate?.locationDetails?.trim();
				if (newLocationDetails !== existingEvent.locationDetails) {
					validFieldsToUpdate.locationDetails = newLocationDetails || null;
					if (shouldNotify && !notificationFields.includes('location')) notificationFields.push('location');
				}
			}

			// Process other fields
			if (
				!isNullOrUndefined(dataToUpdate?.visibility) &&
				dataToUpdate.visibility !== existingEvent.visibility
			) {
				validFieldsToUpdate.visibility = dataToUpdate.visibility;
			}

			if (!isNullOrUndefined(dataToUpdate?.timezone) && dataToUpdate.timezone !== existingEvent.timezone) {
				validFieldsToUpdate.timezone = dataToUpdate.timezone;
			}

			// Event type update - only if explicitly provided
			if (!isNullOrUndefined(dataToUpdate?.eventType)) {
				if (dataToUpdate.eventType !== existingEvent.eventType) {
					validFieldsToUpdate.eventType = dataToUpdate.eventType;
				}
			}

			if (Object.keys(validFieldsToUpdate).length === 0) {
				return {
					success: false,
					error: EVENT_ERRORS.NO_DATA_TO_UPDATE,
				};
			}
			// Update the event in the database
			const updatedEvent = await prisma.event.update({
				where: { id: eventId },
				data: validFieldsToUpdate,
				include: {
					locationPlace: true,
				},
			});

			// Send notification if important fields changed and event is UPCOMING/ACTIVE
			if (shouldNotify && notificationFields.length > 0) {
				await this.sendEventUpdateNotifications(eventId, existingEvent.title, notificationFields);
			}

			logger.info('Event updated successfully', {
				eventId,
				userId,
				updatedFields: Object.keys(validFieldsToUpdate),
				notificationsSent: notificationFields.length > 0,
			});

			return {
				success: true,
				event: {
					id: updatedEvent.id,
					title: updatedEvent.title,
					description: updatedEvent.description,
					startDateUtc: updatedEvent.startDateUtc.toISOString(),
					endDateUtc: updatedEvent.endDateUtc?.toISOString() ?? null,
					locationPlaceId: updatedEvent.locationPlaceId,
					locationPlace: {
						id: updatedEvent.locationPlace.id,
						displayName: updatedEvent.locationPlace.displayName,
						formattedAddress: updatedEvent.locationPlace.formattedAddress,
						shortFormattedAddress: updatedEvent.locationPlace.shortFormattedAddress,
						latitude: Number(updatedEvent.locationPlace.latitude),
						longitude: Number(updatedEvent.locationPlace.longitude),
						city: updatedEvent.locationPlace.city,
						state: updatedEvent.locationPlace.state,
						country: updatedEvent.locationPlace.country,
						countryCode: updatedEvent.locationPlace.countryCode,
						neighborhood: updatedEvent.locationPlace.neighborhood,
						placeTypes: updatedEvent.locationPlace.placeTypes,
						primaryType: updatedEvent.locationPlace.primaryType,
						fetchedAtUtc: updatedEvent.locationPlace.fetchedAtUtc.toISOString(),
						updatedAtUtc: updatedEvent.locationPlace.updatedAtUtc.toISOString(),
					},
					locationDetails: updatedEvent.locationDetails,
					eventType: updatedEvent.eventType,
					visibility: updatedEvent.visibility as EventVisibility,
					status: updatedEvent.status as EventStatus,
					timezone: updatedEvent.timezone,
					promptsGenerated: updatedEvent.promptsGenerated,
					creatorId: updatedEvent.creatorId,
					createdAtUtc: updatedEvent.createdAtUtc.toISOString(),
					updatedAtUtc: updatedEvent.updatedAtUtc.toISOString(),
					deletedAtUtc: updatedEvent.deletedAtUtc?.toISOString() ?? null,
				},
			};
		} catch (error: any) {
			logger.error('Error updating event', {
				error: error.message,
				eventId,
				userId,
				updateData: dataToUpdate,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_UPDATE,
			};
		}
	}

	/**
	 * Delete an event as the creator
	 * - DRAFT/UPCOMING events: Soft delete with cancellation notifications
	 * - COMPLETED events: Only allowed if all participants have removed their participation
	 * - ACTIVE events: Not allowed
	 */
	async deleteEvent(eventId: string, userId: string): Promise<DeleteEventResponse> {
		try {
			logger.info('Event deletion initiated', {
				eventId,
				userId,
			});

			// Fetch event with required fields
			const event = await prisma.event.findUnique({
				where: { id: eventId },
				select: {
					id: true,
					title: true,
					creatorId: true,
					status: true,
					deletedAtUtc: true,
				},
			});

			if (!event) {
				logger.warn('Event deletion failed: event not found', {
					eventId,
					userId,
				});
				return {
					success: false,
					error: EVENT_ERRORS.NOT_FOUND,
				};
			}

			// Check if event is already deleted
			if (event.deletedAtUtc) {
				logger.warn('Event deletion failed: event already deleted', {
					eventId,
					userId,
					deletedAt: event.deletedAtUtc,
				});
				return {
					success: false,
					error: EVENT_ERRORS.NOT_FOUND,
				};
			}

			// Authorization check: only creator can delete
			if (userId !== event.creatorId) {
				logger.warn('Event deletion unauthorized: user is not creator', {
					eventId,
					userId,
					creatorId: event.creatorId,
				});
				return {
					success: false,
					error: EVENT_ERRORS.ONLY_HOST_CAN_DELETE_EVENT,
				};
			}

			// Handle deletion based on event status
			switch (event.status) {
				case EventStatus.DRAFT:
					// Soft delete draft events
					await prisma.event.update({
						where: { id: eventId },
						data: {
							deletedAtUtc: getUtcNow(),
							status: EventStatus.CANCELLED,
						},
					});

					logger.info('Draft event deleted successfully', {
						eventId,
						userId,
						title: event.title,
					});

					return { success: true };

				case EventStatus.UPCOMING:
					// Cancel upcoming event and notify participants
					await this.sendEventCancellationNotifications(eventId, event.title);

					await prisma.event.update({
						where: { id: eventId },
						data: {
							deletedAtUtc: getUtcNow(),
							status: EventStatus.CANCELLED,
						},
					});

					logger.info('Upcoming event cancelled successfully', {
						eventId,
						userId,
						title: event.title,
					});

					return { success: true };

				case EventStatus.ACTIVE:
					logger.warn('Event deletion failed: cannot delete active event', {
						eventId,
						userId,
						status: event.status,
					});
					return {
						success: false,
						error: EVENT_ERRORS.CANNOT_DELETE_ONGOING,
					};

				case EventStatus.CANCELLED:
					logger.warn('Event deletion failed: event already cancelled', {
						eventId,
						userId,
						status: event.status,
					});
					return {
						success: false,
						error: EVENT_ERRORS.CANNOT_DELETE_CANCELLED,
					};

				case EventStatus.COMPLETED: {
					// Check if creator has removed their participation first
					const creatorRemoval = await prisma.userEventRemoval.findFirst({
						where: {
							userId,
							eventId,
						},
					});

					if (!creatorRemoval) {
						logger.warn('Event deletion failed: creator must remove participation first', {
							eventId,
							userId,
						});
						return {
							success: false,
							error: EVENT_ERRORS.CREATOR_MUST_REMOVE_PARTICIPATION_FIRST,
						};
					}

					// Check if all participants have removed their participation
					const activeParticipants = await prisma.invitation.findMany({
						where: {
							eventId,
							status: { not: InvitationStatus.DECLINED },
							userRemoval: {
								none: {}, // No removal records exist for this invitation
							},
						},
						select: {
							id: true,
							invitedUser: {
								select: { name: true },
							},
						},
					});

					if (activeParticipants.length > 0) {
						logger.warn('Event deletion failed: participants still active', {
							eventId,
							userId,
							activeParticipantsCount: activeParticipants.length,
						});
						return {
							success: false,
							error: EVENT_ERRORS.CANNOT_DELETE_COMPLETED,
						};
					}

					// All participants (including creator) have removed participation - delete event
					await prisma.event.update({
						where: { id: eventId },
						data: { deletedAtUtc: getUtcNow() },
					});

					logger.info('Completed event deleted successfully', {
						eventId,
						userId,
						title: event.title,
					});

					return { success: true };
				}

				default:
					logger.error('Event deletion failed: invalid status', {
						eventId,
						userId,
						status: event.status,
					});
					return {
						success: false,
						error: EVENT_ERRORS.INVALID_STATUS_FOR_DELETION,
					};
			}
		} catch (error: any) {
			logger.error('Error in deleteEvent', {
				error: error.message,
				eventId,
				userId,
				stack: error.stack,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_DELETE,
			};
		}
	}

	/**
	 * Get user's calendar view for a specific month showing event counts per day
	 * Returns events the user is participating in (created or invited to) excluding removed events
	 */
	async getUserCalendar(userId: string, month: number, year: number): Promise<GetUserCalendarResponse> {
		try {
			// Validate month and year
			if (month < 1 || month > 12) {
				return {
					success: false,
					error: VALIDATION_ERRORS.INVALID_MONTH,
				};
			}

			if (year < 2020 || year > 2050) {
				return {
					success: false,
					error: VALIDATION_ERRORS.INVALID_YEAR,
				};
			}

			// Calculate date range for the month
			const startDateUtc = new Date(year, month - 1, 1); // First day of month
			const endDateUtc = new Date(year, month, 0, 23, 59, 59, 999); // Last day of month

			// Get all events where user has an invitation (including HOST status)
			// but exclude events where user has removed participation from that specific event
			const events = await prisma.event.findMany({
				where: {
					deletedAtUtc: null,
					// User has not removed participation from THIS specific event
					userRemovals: {
						none: {
							userId: userId,
						},
					},
					// User has invitation (ACCEPTED, PENDING, or HOST)
					invitations: {
						some: {
							invitedUserId: userId,
							status: { in: [InvitationStatus.ACCEPTED, InvitationStatus.PENDING, InvitationStatus.HOST] },
							revokedAtUtc: null,
						},
					},
					// Event overlaps with requested month
					AND: [{ startDateUtc: { lte: endDateUtc } }, { endDateUtc: { gte: startDateUtc } }],
				},
				select: {
					id: true,
					title: true,
					status: true,
					startDateUtc: true,
					endDateUtc: true,
					timezone: true,
				},
				orderBy: { startDateUtc: 'asc' },
			});

			// Group events by date and categorize as past/upcoming
			const calendar: { [date: string]: any } = {};
			const now = new Date();

			for (const event of events) {
				const eventDate = DateTime.fromJSDate(event.startDateUtc).toFormat('yyyy-MM-dd');

				if (!calendar[eventDate]) {
					calendar[eventDate] = {
						date: eventDate,
						pastEventsCount: 0,
						upcomingEventsCount: 0,
						totalEvents: 0,
					};
				}

				calendar[eventDate].totalEvents++;

				// Consider ACTIVE events as upcoming
				if (event.status === EventStatus.COMPLETED || event.endDateUtc < now) {
					calendar[eventDate].pastEventsCount++;
				} else {
					calendar[eventDate].upcomingEventsCount++;
				}
			}

			logger.info('User calendar retrieved successfully', {
				userId,
				month,
				year,
				eventsFound: events.length,
				daysWithEvents: Object.keys(calendar).length,
			});

			return {
				success: true,
				calendar,
				month,
				year,
			};
		} catch (error: any) {
			logger.error('Error getting user calendar', {
				error: error.message,
				userId,
				month,
				year,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET,
			};
		}
	}

	/**
	 * Remove participation from a completed event (works for both participants and creators)
	 * - Only works for COMPLETED events
	 * - Cleans up user's photos and creates removal record
	 * - Creators can remove their participation (required before deleting event)
	 * - Participants can remove their participation via their invitation
	 */
	async removeParticipationFromEvent(eventId: string, userId: string): Promise<DeleteEventResponse> {
		try {
			logger.info('Participation removal initiated', {
				eventId,
				userId,
			});

			// First, get the event to validate its status
			const event = await prisma.event.findUnique({
				where: { id: eventId },
				select: {
					id: true,
					title: true,
					status: true,
					deletedAtUtc: true,
					creatorId: true,
				},
			});

			if (!event || event.deletedAtUtc) {
				logger.warn('Participation removal failed: event not found or deleted', {
					eventId,
					userId,
				});
				return {
					success: false,
					error: EVENT_ERRORS.NOT_FOUND,
				};
			}

			// Only allow removal from completed events
			if (event.status !== EventStatus.COMPLETED) {
				logger.warn('Participation removal failed: event not completed', {
					eventId,
					userId,
					status: event.status,
				});

				// Give specific guidance for upcoming events
				if (event.status === EventStatus.UPCOMING) {
					return {
						success: false,
						error: EVENT_ERRORS.CANNOT_REMOVE_FROM_UPCOMING,
					};
				}

				return {
					success: false,
					error: EVENT_ERRORS.ONLY_COMPLETED_EVENTS_REMOVABLE,
				};
			}

			// Check if participation was already removed
			const existingRemoval = await prisma.userEventRemoval.findFirst({
				where: {
					eventId,
					userId,
				},
			});

			if (existingRemoval) {
				logger.warn('Participation removal failed: already removed', {
					eventId,
					userId,
					existingRemovalId: existingRemoval.id,
				});
				return {
					success: false,
					error: EVENT_ERRORS.PARTICIPATION_ALREADY_REMOVED,
				};
			}

			const isCreator = event.creatorId === userId;
			let invitationId: string | null = null;

			if (isCreator) {
				// For creators, invitationId remains null
				logger.info('Creator removing their own participation', {
					eventId,
					userId,
					isCreator: true,
					eventTitle: event.title,
				});
			} else {
				// For participants, find their invitation
				const invitation = await prisma.invitation.findFirst({
					where: {
						eventId,
						invitedUserId: userId,
						revokedAtUtc: null, // Only non-revoked invitations
						status: { not: InvitationStatus.DECLINED },
					},
				});

				if (!invitation) {
					logger.warn('Participation removal failed: invitation not found or not eligible', {
						eventId,
						userId,
						isCreator: false,
					});
					return {
						success: false,
						error: EVENT_ERRORS.INVITATION_NOT_FOUND,
					};
				}

				invitationId = invitation.id;
				logger.info('Participant removing their participation', {
					eventId,
					userId,
					invitationId,
					eventTitle: event.title,
				});
			}

			// Create removal record and cleanup photos in transaction
			await prisma.$transaction([
				prisma.userEventRemoval.create({
					data: {
						eventId,
						userId,
						invitationId,
					},
				}),
				// Soft delete any photo prompt instances assigned to this user
				prisma.photoPromptInstance.updateMany({
					where: {
						userId,
						eventId,
						deletedAtUtc: null,
					},
					data: {
						deletedAtUtc: getUtcNow(),
					},
				}),
			]);

			// Cleanup user's photos from the event
			await this.cleanupUserPhotosFromCompletedEvent(userId, eventId);

			logger.info('Participation removed successfully', {
				eventId,
				userId,
				invitationId,
				isCreator,
				eventTitle: event.title,
				userType: isCreator ? 'creator' : 'participant',
			});

			return {
				success: true,
			};
		} catch (error: any) {
			logger.error('Error in removeParticipationFromEvent', {
				error: error.message,
				eventId,
				userId,
				stack: error.stack,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_DELETE,
			};
		}
	}

	// ================================================
	// PRIVATE METHODS / HELPERS
	// ================================================

	private async sendEventUpdateNotifications(
		eventId: string,
		eventTitle: string,
		changedFields: string[],
	): Promise<void> {
		try {
			// Get all invited users with PENDING or ACCEPTED status
			const invitations = await prisma.invitation.findMany({
				where: {
					eventId,
					status: { in: [InvitationStatus.PENDING, InvitationStatus.ACCEPTED] },
				},
				select: { invitedUserId: true },
			});

			if (invitations.length === 0) return;

			// Create user-friendly message about what changed
			const changesText = this.formatChangedFields(changedFields);

			// Send notification to each invited user
			const notificationPromises = invitations.map((invitation) =>
				prisma.notification.create({
					data: {
						userId: invitation.invitedUserId,
						eventId,
						type: NotificationType.EVENT_UPDATES,
						title: 'flow.notifications.events.updated.title',
						body: 'flow.notifications.events.updated.body',
						data: {
							version: 1,
							type: NotificationType.EVENT_UPDATES,
							verb: NotificationsVerb.EVENT_UPDATED,
							translationParams: {
								eventTitle,
								changesText,
							},
						},
						scheduledForUtc: getUtcNow(),
					},
				}),
			);

			await Promise.all(notificationPromises);

			logger.info('Event update notifications sent', {
				eventId,
				recipientCount: invitations.length,
				changedFields,
			});
		} catch (error: any) {
			logger.error('Failed to send event update notifications', {
				error: error.message,
				eventId,
				changedFields,
			});
			// Don't throw - notification failure shouldn't fail the update
		}
	}

	private formatChangedFields(fields: string[]): string {
		if (fields.length === 1) {
			return fields[0];
		} else if (fields.length === 2) {
			return `${fields[0]} and ${fields[1]}`;
		} else {
			const lastField = fields.pop();
			return `${fields.join(', ')}, and ${lastField}`;
		}
	}

	/**
	 * Cleanup user photos from completed event
	 * Shared logic for both creator and participant removal
	 */
	private async cleanupUserPhotosFromCompletedEvent(userId: string, eventId: string): Promise<void> {
		try {
			// Get user's photo IDs for this event
			const photoIds = await prisma.eventPhoto
				.findMany({
					where: { userId, eventId },
					select: { id: true },
				})
				.then((photos) => photos.map((p) => p.id));

			if (photoIds.length > 0) {
				logger.info('Starting photo cleanup for completed event removal', {
					userId,
					eventId,
					photoCount: photoIds.length,
				});

				const result = await eventPhotosService.deletePhotos(photoIds, userId);

				if (result.success) {
					logger.info('Photo cleanup completed successfully', {
						userId,
						eventId,
						deletedCount: result.deletedCount,
					});
				} else {
					logger.error('Photo cleanup failed during event removal', {
						userId,
						eventId,
						error: result.error,
					});
					// Don't throw - photo cleanup failure shouldn't fail event removal
				}
			}
		} catch (error: any) {
			logger.error('Error during photo cleanup for completed event removal', {
				userId,
				eventId,
				error: error.message,
			});
			// Don't throw - photo cleanup failure shouldn't fail event removal
		}
	}

	private async sendEventCancellationNotifications(eventId: string, eventTitle: string): Promise<void> {
		try {
			// Get all invited users with PENDING or ACCEPTED status
			const invitations = await prisma.invitation.findMany({
				where: {
					eventId,
					status: { in: [InvitationStatus.PENDING, InvitationStatus.ACCEPTED] },
				},
				select: { invitedUserId: true },
			});

			if (invitations.length === 0) return;

			// Send notification to each invited user
			const notificationPromises = invitations.map((invitation) =>
				prisma.notification.create({
					data: {
						userId: invitation.invitedUserId,
						eventId,
						type: NotificationType.INVITATIONS,
						title: 'flow.notifications.events.canceled.title',
						body: 'flow.notifications.events.canceled.body',
						data: {
							version: 1,
							type: NotificationType.EVENT_UPDATES,
							verb: NotificationsVerb.EVENT_CANCELED,
							translationParams: {
								eventTitle,
							},
						},
						scheduledForUtc: getUtcNow(),
					},
				}),
			);

			await Promise.all(notificationPromises);

			logger.info('Event cancellation notifications sent', {
				eventId,
				recipientCount: invitations.length,
			});
		} catch (error: any) {
			logger.error('Failed to send event cancellation notifications', {
				error: error.message,
				eventId,
			});
			// Don't throw - notification failure shouldn't fail the cancellation
		}
	}

	private validateStatusToUpdateEvent(newStatus: string, existingEventData: any, userId: string) {
		// Business Rule: Cancelled or completed events can't be updated
		if (
			existingEventData.status === EventStatus.CANCELLED ||
			existingEventData.status === EventStatus.COMPLETED
		) {
			logger.debug('Update attempted on completed/cancelled event', {
				eventId: existingEventData.id,
				userId,
				status: existingEventData.status,
			});
			throw new Error(EVENT_ERRORS.CANNOT_UPDATE_CANCELLED);
		}

		// Business Rule: Can't update status to CANCELLED (only via delete endpoint)
		if (newStatus === EventStatus.CANCELLED) {
			logger.debug('Attempted to set status to cancelled via update', {
				eventId: existingEventData.id,
				userId,
			});
			throw new Error(EVENT_ERRORS.CANNOT_SET_CANCELLED);
		}

		// Business Rule: Can't update to DRAFT status once published
		if (newStatus === EventStatus.DRAFT) {
			logger.debug('Attempted to revert published event to draft', {
				eventId: existingEventData.id,
				userId,
				currentStatus: existingEventData.status,
			});
			throw new Error(EVENT_ERRORS.CANNOT_REVERT_TO_DRAFT);
		}
	}

	private validateTitleToUpdateEvent(newTitle: string, existingEventData: any, userId: string) {
		if (!newTitle.trim()) {
			logger.debug('Update failed: empty title provided', {
				eventId: existingEventData.id,
				userId,
			});
			throw new Error(EVENT_ERRORS.TITLE_REQUIRED);
		}
		if (newTitle.trim().length > 100) {
			logger.debug('Update failed: title too long', {
				eventId: existingEventData.id,
				userId,
				titleLength: newTitle.trim().length,
			});
			throw new Error(EVENT_ERRORS.TITLE_TOO_LONG);
		}
	}

	private validateStartDateToUpdateEvent(
		newStartDate: Date,
		existingEventData: any,
		areBothDatesUpdated: boolean,
	) {
		if (Number.isNaN(newStartDate.getTime())) {
			throw new TypeError(VALIDATION_ERRORS.INVALID_START_DATE_FORMAT);
		}
		if (newStartDate < getUtcNow()) {
			throw new Error(EVENT_ERRORS.START_DATE_FUTURE);
		}

		if (!areBothDatesUpdated && newStartDate.getTime() >= existingEventData.endDateUtc.getTime()) {
			throw new Error(VALIDATION_ERRORS.START_DATE_AFTER_END_DATE);
		}
	}

	private validateEndDateToUpdateEvent(newEndDate: Date, existingEventData: any, startDateUtc: Date) {
		if (Number.isNaN(newEndDate.getTime())) {
			throw new TypeError(VALIDATION_ERRORS.INVALID_END_DATE_FORMAT);
		}
		if (newEndDate <= startDateUtc) {
			throw new Error(EVENT_ERRORS.END_DATE_AFTER_START);
		}
	}

	/**
	 * Attempt to render a missing locale on-demand for a PhotoPromptSpec
	 * Returns the newly created render or null if rendering fails
	 */
	private async renderMissingLocale(
		eventId: string,
		specId: string,
		specDbId: string,
		locale: string,
	): Promise<any | null> {
		try {
			logger.info('Attempting on-demand locale rendering', {
				eventId,
				specId,
				locale,
			});

			// Load the full spec from database
			const fullSpec = await prisma.photoPromptSpec.findUnique({
				where: { id: specDbId },
			});

			if (!fullSpec) {
				logger.warn('Spec not found for on-demand rendering', {
					eventId,
					specId,
					specDbId,
				});
				return null;
			}

			// Prepare spec JSON for rendering
			const specsJson = JSON.stringify([
				{
					specId: fullSpec.specId,
					phase: fullSpec.phase,
					shotType: fullSpec.shotType,
					socialRisk: fullSpec.socialRisk,
					tags: fullSpec.tags,
					...(typeof fullSpec.specJson === 'object' && fullSpec.specJson !== null ? fullSpec.specJson : {}),
				},
			]);

			// Call RENDER_LOCALES
			const result = await openaiService.renderLocales({
				targetLocale: locale,
				tonePolicy: 'PLAYFUL',
				specsJson,
			});

			if (result.status !== 'completed' || !result.output_text) {
				throw new Error(result.error?.message || 'RENDER_LOCALES execution failed');
			}

			// Parse the response
			const parsed = parseFlowRenderLocalesResponse(result.output_text);
			if (!parsed.success || parsed.data.missions.length === 0) {
				throw new Error('RENDER_LOCALES response validation failed');
			}

			const mission = parsed.data.missions[0];

			// Save the render to database
			const newRender = await prisma.photoPromptRender.create({
				data: {
					specId: specDbId,
					locale,
					title: mission.title,
					body: mission.body,
					description: mission.uiDescription,
					tone: mission.tone,
					renderVersion: 1,
				},
			});

			logger.info('On-demand locale rendering succeeded', {
				eventId,
				specId,
				locale,
				renderId: newRender.id,
			});

			return newRender;
		} catch (error: any) {
			logger.warn('On-demand locale rendering failed', {
				eventId,
				specId,
				locale,
				error: error.message,
			});
			return null;
		}
	}

	/**
	 * Get the next upcoming event date for a user
	 */
	async getNextEventDate(userId: string): Promise<GetNextEventDateResponse> {
		try {
			logger.info('Getting next event date', { userId });

			// Find the user's next upcoming event through invitations with status ACCEPTED or HOST
			const invitation = await prisma.invitation.findFirst({
				where: {
					invitedUserId: userId,
					status: {
						in: [InvitationStatus.ACCEPTED, InvitationStatus.HOST],
					},
					revokedAtUtc: null,
					event: {
						deletedAtUtc: null,
						status: EventStatus.UPCOMING,
						startDateUtc: {
							gt: new Date(),
						},
					},
				},
				include: {
					event: {
						select: {
							startDateUtc: true,
							timezone: true,
						},
					},
				},
				orderBy: {
					event: {
						startDateUtc: 'asc',
					},
				},
			});

			const nextEvent = invitation?.event ?? null;

			const nextDate = nextEvent ? nextEvent.startDateUtc.toISOString() : null;

			logger.info('Next event date retrieved', {
				userId,
				nextDate,
			});

			return {
				success: true,
				date: nextDate,
			};
		} catch (error: any) {
			logger.error('Error getting next event date', {
				error: error.message,
				userId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET,
			};
		}
	}

	/**
	 * Get monthly events summary for a user
	 * Returns count of events and their IDs grouped by date
	 */
	async getMonthlySummary(userId: string, month: number, year: number): Promise<GetMonthlySummaryResponse> {
		try {
			logger.info('Getting monthly summary', { userId, month, year });

			// Validate month and year
			if (month < 1 || month > 12) {
				logger.warn('Invalid month provided', { month, year });
				return {
					success: false,
					error: VALIDATION_ERRORS.INVALID_MONTH,
				};
			}

			if (year < 2000 || year > 2100) {
				logger.warn('Invalid year provided', { month, year });
				return {
					success: false,
					error: VALIDATION_ERRORS.INVALID_YEAR,
				};
			}

			// Calculate the start and end dates for the month in UTC
			// Add buffer for timezone offsets (max UTC+14 to UTC-12 = 26 hours)
			const startDate = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
			startDate.setHours(startDate.getHours() - 14); // Buffer for UTC+14

			const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
			endDate.setHours(endDate.getHours() + 12); // Buffer for UTC-12

			logger.debug('Monthly summary date range with timezone buffer', {
				startDate: startDate.toISOString(),
				endDate: endDate.toISOString(),
			});

			// Get all events where the user is creator or accepted/pending invitee
			// Fetch with a buffer to account for timezone differences
			const events = await prisma.event.findMany({
				where: {
					deletedAtUtc: null,
					startDateUtc: {
						gte: startDate,
						lte: endDate,
					},
					OR: [
						{ creatorId: userId },
						{
							invitations: {
								some: {
									invitedUserId: userId,
									status: {
										in: [InvitationStatus.ACCEPTED, InvitationStatus.PENDING],
									},
								},
							},
						},
					],
				},
				select: {
					id: true,
					startDateUtc: true,
					timezone: true,
				},
				orderBy: { startDateUtc: 'asc' },
			});

			logger.debug('Events found for monthly summary', {
				userId,
				month,
				year,
				eventsCount: events.length,
			});

			// Group events by date (in their local timezone)
			// Filter to only include events that fall in the requested month
			const eventsByDate: { [date: string]: { count: number; eventIds: string[] } } = {};
			let totalCount = 0;

			for (const event of events) {
				// Convert to the event's timezone
				const eventDateTime = DateTime.fromJSDate(event.startDateUtc, { zone: event.timezone });
				const eventMonth = eventDateTime.month;
				const eventYear = eventDateTime.year;

				// Only include events that fall in the requested month/year when converted to their timezone
				if (eventMonth === month && eventYear === year) {
					const eventDate = eventDateTime.toFormat('yyyy-MM-dd');

					if (!eventsByDate[eventDate]) {
						eventsByDate[eventDate] = {
							count: 0,
							eventIds: [],
						};
					}

					eventsByDate[eventDate].count++;
					eventsByDate[eventDate].eventIds.push(event.id);
					totalCount++;
				}
			}

			logger.info('Monthly summary retrieved', {
				userId,
				month,
				year,
				totalEvents: totalCount,
				daysWithEvents: Object.keys(eventsByDate).length,
				queriedEvents: events.length,
			});

			return {
				success: true,
				totalEventsCount: totalCount,
				eventsByDate,
			};
		} catch (error: any) {
			logger.error('Error getting monthly summary', {
				error: error.message,
				userId,
				month,
				year,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET,
			};
		}
	}
}

export const eventsService = new EventsService();
