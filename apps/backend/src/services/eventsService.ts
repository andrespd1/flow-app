import { prisma } from '@config/db-client';
import logger from '@config/logger';
import {
	EventVisibility,
	EventStatus,
	InvitationStatus,
} from '@flow/shared/enums';
import {
	EVENT_ERRORS,
	USER_ERRORS,
	OPERATION_ERRORS,
	VALIDATION_ERRORS,
} from '@constants/messages';
import type {
	CreateEventRequestBody,
	UpdateEventRequestBody,
	SendInvitationsRequest,
} from '@flow/shared/requests';
import type {
	EventResponse,
	GetHostedEventsResponse,
	GetEventDetailsResponse,
	GetAttendingEventsResponse,
	SendInvitationsResponse,
	DeleteEventResponse,
} from '@flow/shared/responses';
import type { WeatherData } from '@flow/shared/entities';
import { weatherService } from './weatherService';
import { reverseGeocode } from '@config/openweathermap';
import { openaiService } from './openaiService';
import { sendSMS } from '@config/twilio-verifier';
import {
	calculatePagination,
	validatePhoneNumber,
	getUtcNow,
	convertToUtc,
} from '@utilities';
import { eventPhotosService } from './eventPhotosService';
import { DateTime } from 'luxon';

export class EventsService {
	async createEvent(
		userId: string,
		eventData: CreateEventRequestBody,
	): Promise<EventResponse> {
		try {
			const {
				title,
				description,
				startDate,
				endDate,
				locationName,
				locationLat,
				locationLng,
				locationDetails,
				visibility = EventVisibility.PRIVATE,
				timezone,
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

			const startDateTime = DateTime.fromISO(startDate);
			if (startDateTime.isValid) {
				return {
					success: false,
					error: VALIDATION_ERRORS.INVALID_START_DATE_FORMAT,
				};
			}
			const startDateObj = startDateTime.toJSDate();

			if (convertToUtc(startDateTime, timezone) < getUtcNow()) {
				logger.debug('Event creation failed: past start date', {
					userId,
					startDate,
				});
				return {
					success: false,
					error: EVENT_ERRORS.START_DATE_FUTURE,
				};
			}

			const endDateTime = DateTime.fromISO(endDate);

			if (endDateTime.isValid) {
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

			// Validate required fields
			if (locationName?.trim()) {
				return {
					success: false,
					error: EVENT_ERRORS.LOCATION_NAME_REQUIRED,
				};
			}

			if (locationLat || locationLng) {
				return {
					success: false,
					error: EVENT_ERRORS.LOCATION_COORDINATES_REQUIRED,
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

			if (timezone) {
				return {
					success: false,
					error: EVENT_ERRORS.TIMEZONE_REQUIRED,
				};
			}

			// Classify the event using AI
			const eventType = await openaiService.classifyEvent(
				title.trim(),
				startDateObj,
				description?.trim(),
			);

			// Resolve country from coordinates if available
			let country: string | null = null;
			if (locationLat && locationLng) {
				country = await reverseGeocode(locationLat, locationLng);
			}

			const event = await prisma.event.create({
				data: {
					title: title.trim(),
					description: description?.trim() ?? null,
					startDate: startDateObj,
					endDate: endDateObj,
					locationName: locationName.trim(),
					locationLat: locationLat,
					locationLng: locationLng,
					locationDetails: locationDetails,
					country: country!,
					eventType,
					visibility,
					status: EventStatus.UPCOMING,
					timezone: timezone,
					promptsGenerated: false,
					creatorId: userId,
				},
			});

			logger.info('Event created successfully', {
				eventId: event.id,
				userId,
				title: event.title,
			});

			return {
				success: true,
				event: {
					id: event.id,
					title: event.title,
					description: event.description,
					startDate: event.startDate.toISOString(),
					endDate: event.endDate?.toISOString() ?? null,
					locationName: event.locationName,
					locationLat: Number(event.locationLat),
					locationLng: Number(event.locationLng),
					locationDetails: event.locationDetails,
					country: event.country,
					eventType: event.eventType,
					visibility: event.visibility as EventVisibility,
					status: event.status as EventStatus,
					timezone: event.timezone,
					promptsGenerated: event.promptsGenerated,
					creatorId: event.creatorId,
					createdAt: event.createdAtUtc.toISOString(),
					updatedAt: event.updatedAtUtc.toISOString(),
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

	async getEventDetails(eventId: string): Promise<GetEventDetailsResponse> {
		try {
			const event = await prisma.event.findUnique({
				where: { id: eventId },
				include: {
					creator: {
						select: {
							id: true,
							name: true,
							profilePhotoUrl: true,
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

			// Fetch weather if event has location
			if (event.locationLat && event.locationLng) {
				weather = await weatherService.getWeatherForEvent(
					eventId,
					Number(event.locationLat),
					Number(event.locationLng),
					event.startDate,
				);
			}

			return {
				success: true,
				event: {
					id: event.id,
					title: event.title,
					description: event.description,
					startDate: event.startDate.toISOString(),
					endDate: event.endDate?.toISOString() ?? null,
					locationName: event.locationName,
					locationLat: Number(event.locationLat),
					locationLng: Number(event.locationLng),
					locationDetails: event.locationDetails,
					country: event.country,
					eventType: event.eventType,
					visibility: event.visibility as EventVisibility,
					status: event.status as EventStatus,
					timezone: event.timezone,
					promptsGenerated: event.promptsGenerated,
					creatorId: event.creatorId,
					createdAt: event.createdAtUtc.toISOString(),
					updatedAt: event.updatedAtUtc.toISOString(),
					creator: event.creator,
					weather: weather ?? undefined,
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

	async getHostedEvents(
		userId: string,
		page: number = 1,
		pageSize: number = 10,
	): Promise<GetHostedEventsResponse> {
		try {
			// Get total count for pagination
			const total = await prisma.event.count({
				where: { creatorId: userId },
			});

			// Calculate pagination
			const pagination = calculatePagination(page, pageSize, total);

			// Get events with pagination
			const events = await prisma.event.findMany({
				where: { creatorId: userId },
				orderBy: { createdAtUtc: 'desc' },
				skip: pagination.skip,
				take: pagination.take,
			});

			return {
				success: true,
				events: events.map((event) => ({
					id: event.id,
					title: event.title,
					description: event.description,
					startDate: event.startDate.toISOString(),
					endDate: event.endDate?.toISOString() ?? null,
					locationName: event.locationName,
					country: event.country,
					visibility: event.visibility as EventVisibility,
					status: event.status as EventStatus,
					creatorId: event.creatorId,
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

	async sendInvitations(
		eventId: string,
		inviterUserId: string,
		inviterPhoneNumber: string,
		request: SendInvitationsRequest,
	): Promise<SendInvitationsResponse> {
		try {
			// Validate event exists and get all necessary fields for business rule validation
			const event = await prisma.event.findUnique({
				where: { id: eventId },
				select: {
					id: true,
					title: true,
					startDate: true,
					locationName: true,
					creatorId: true,
					status: true,
					deletedAtUtc: true,
				},
			});

			if (!event) {
				return {
					success: false,
					error: EVENT_ERRORS.NOT_FOUND,
				};
			}

			// Business Rule: Only event creator can send invitations
			if (event.creatorId !== inviterUserId) {
				logger.warn('Non-creator attempted to send invitations', {
					eventId,
					inviterUserId,
					actualCreatorId: event.creatorId,
				});
				return {
					success: false,
					error: EVENT_ERRORS.ONLY_CREATOR_CAN_INVITE,
				};
			}

			// Business Rule: Cannot send invitations to deleted events
			if (event.deletedAtUtc) {
				logger.debug('Invitation attempt to deleted event', {
					eventId,
					deletedAt: event.deletedAtUtc,
				});
				return {
					success: false,
					error: EVENT_ERRORS.CANNOT_INVITE_TO_DELETED,
				};
			}

			// Business Rule: Cannot send invitations based on event status
			switch (event.status) {
				case EventStatus.DRAFT:
					logger.debug('Invitation attempt to draft event', {
						eventId,
						inviterUserId,
					});
					return { success: false, error: EVENT_ERRORS.CANNOT_INVITE_TO_DRAFT };
				case EventStatus.CANCELLED:
					logger.debug('Invitation attempt to cancelled event', {
						eventId,
						inviterUserId,
					});
					return {
						success: false,
						error: EVENT_ERRORS.CANNOT_INVITE_TO_CANCELLED,
					};
				case EventStatus.COMPLETED:
					logger.debug('Invitation attempt to completed event', {
						eventId,
						inviterUserId,
					});
					return {
						success: false,
						error: EVENT_ERRORS.CANNOT_INVITE_TO_COMPLETED,
					};
				case EventStatus.ACTIVE:
					logger.debug('Invitation attempt to active event', {
						eventId,
						inviterUserId,
					});
					return {
						success: false,
						error: EVENT_ERRORS.CANNOT_INVITE_TO_ACTIVE,
					};
			}

			// Business Rule: Cannot send invitations to past events
			if (event.startDate < getUtcNow()) {
				logger.debug('Invitation attempt to past event', {
					eventId,
					startDate: event.startDate,
				});
				return {
					success: false,
					error: EVENT_ERRORS.CANNOT_INVITE_TO_PAST,
				};
			}

			const { userIds = [], phoneNumbers = [] } = request;

			// Business Rule: Limit total invitations per request (prevent spam/abuse)
			const totalInvitations = userIds.length + phoneNumbers.length;
			if (totalInvitations > 100) {
				logger.debug('Too many invitations attempted', {
					eventId,
					totalInvitations,
					limit: 100,
				});
				return {
					success: false,
					error: EVENT_ERRORS.TOO_MANY_INVITATIONS,
				};
			}

			// Business Rule: Require at least one invitation
			if (totalInvitations === 0) {
				return {
					success: false,
					error: EVENT_ERRORS.EMPTY_INVITATION_LIST,
				};
			}

			const results = {
				registeredUsers: {
					total: userIds.length,
					successful: 0,
					failed: 0,
					details: [] as any[],
				},
				phoneNumbers: {
					total: phoneNumbers.length,
					successful: 0,
					failed: 0,
					details: [] as any[],
				},
			};

			// Handle registered users
			for (const userId of userIds) {
				try {
					// Prevent owner from inviting themselves
					if (userId === inviterUserId) {
						results.registeredUsers.failed++;
						results.registeredUsers.details.push({
							userId,
							success: false,
							error: USER_ERRORS.CANNOT_INVITE_SELF,
						});
						continue;
					}

					// Check if user exists
					const user = await prisma.user.findUnique({
						where: { id: userId },
						select: { id: true, name: true },
					});

					if (!user) {
						results.registeredUsers.failed++;
						results.registeredUsers.details.push({
							userId,
							success: false,
							error: USER_ERRORS.NOT_FOUND,
						});
						continue;
					}

					// Check if invitation already exists
					const existingInvitation = await prisma.invitation.findFirst({
						where: {
							eventId,
							invitedUserId: userId,
						},
					});

					if (existingInvitation) {
						results.registeredUsers.failed++;
						results.registeredUsers.details.push({
							userId,
							success: false,
							error: USER_ERRORS.ALREADY_INVITED,
						});
						continue;
					}

					// Create invitation
					await prisma.invitation.create({
						data: {
							eventId,
							invitedUserId: userId,
							inviterUserId,
							lastAttemptSentAtUtc: getUtcNow(),
						},
					});

					// Create notification
					await prisma.notification.create({
						data: {
							userId,
							eventId,
							type: 'EVENT_INVITE',
							title: `You're invited to ${event.title}`,
							body: `${
								event.locationName
									? `Join us at ${event.locationName} on`
									: 'Join us on'
							} ${event.startDate.toLocaleDateString()}`,
							data: {
								eventId,
								inviterUserId,
							},
						},
					});

					results.registeredUsers.successful++;
					results.registeredUsers.details.push({
						userId,
						success: true,
					});

					logger.info('Invitation sent to registered user', {
						eventId,
						userId,
						inviterUserId,
					});
				} catch (error: any) {
					results.registeredUsers.failed++;
					results.registeredUsers.details.push({
						userId,
						success: false,
						error: error.message,
					});
				}
			}

			// Handle phone numbers
			for (const phoneNumber of phoneNumbers) {
				try {
					// Validate phone number format first
					const validation = validatePhoneNumber(phoneNumber);
					if (!validation.isValid) {
						results.phoneNumbers.failed++;
						results.phoneNumbers.details.push({
							phoneNumber,
							success: false,
							error: validation.error!,
							userCreated: false,
						});
						continue;
					}
					// Check if phone number belongs to event owner
					if (phoneNumber === inviterPhoneNumber) {
						results.phoneNumbers.failed++;
						results.phoneNumbers.details.push({
							phoneNumber,
							success: false,
							error: USER_ERRORS.CANNOT_INVITE_SELF,
							userCreated: false,
						});
						continue;
					}

					let user = await prisma.user.findUnique({
						where: { phoneNumber },
						select: {
							id: true,
							name: true,
							profilePhotoUrl: true,
							_count: {
								select: {
									pushTokens: true,
								},
							},
						},
					});

					let userCreated = false;
					let isRegisteredUser = false;

					// Create user if doesn't exist
					if (!user) {
						user = await prisma.user.create({
							data: {
								phoneNumber,
								name: '', // Empty name for unregistered users
							},
							select: {
								id: true,
								name: true,
								profilePhotoUrl: true,
								_count: {
									select: {
										pushTokens: true,
									},
								},
							},
						});
						userCreated = true;
						logger.info('Created user for phone number invitation', {
							phoneNumber: phoneNumber.replace(/\d(?=\d{4})/g, '*'),
							userId: user.id,
						});
					} else {
						// Check if user is registered (has name or profile photo or push tokens)
						isRegisteredUser = !!(
							user.name.trim() ||
							user._count.pushTokens > 0 ||
							user.profilePhotoUrl
						);
					}

					// Check if invitation already exists
					const existingInvitation = await prisma.invitation.findFirst({
						where: {
							eventId,
							invitedUserId: user.id,
						},
					});

					if (existingInvitation) {
						results.phoneNumbers.failed++;
						results.phoneNumbers.details.push({
							phoneNumber,
							success: false,
							error: USER_ERRORS.ALREADY_INVITED,
							userCreated,
						});
						continue;
					}

					// Create invitation
					await prisma.invitation.create({
						data: {
							eventId,
							invitedUserId: user.id,
							inviterUserId,
							lastAttemptSentAtUtc: getUtcNow(),
						},
					});

					if (isRegisteredUser) {
						// For registered users, create notification instead of sending SMS
						await prisma.notification.create({
							data: {
								userId: user.id,
								eventId,
								type: 'EVENT_INVITE',
								title: `You're invited to ${event.title}`,
								body: `${
									event.locationName
										? `Join us at ${event.locationName} on`
										: 'Join us on'
								} ${event.startDate.toLocaleDateString()}`,
								data: {
									eventId,
									inviterUserId,
								},
							},
						});

						results.phoneNumbers.successful++;
						results.phoneNumbers.details.push({
							phoneNumber,
							success: true,
							userCreated,
							isRegisteredUser: true,
						});

						logger.info('Invitation sent to registered user via notification', {
							eventId,
							phoneNumber: phoneNumber.replace(/\d(?=\d{4})/g, '*'),
							userId: user.id,
							userCreated,
						});
					} else {
						// For unregistered users, send SMS
						const locationName = event.locationName ?? '';
						const smsMessage = `🎉 You're invited to "${
							event.title
						}"! ${locationName} 📅 ${event.startDate.toLocaleDateString()}`;

						const downloadAppMessage =
							'\n\nDownload Flow to join the event and see all the details: https://joinflow.app/download';

						const smsResult = await sendSMS(
							phoneNumber,
							process.env.CURRENT_ENV === 'production'
								? smsMessage + downloadAppMessage
								: smsMessage,
						);

						if (!smsResult.success) {
							results.phoneNumbers.failed++;
							results.phoneNumbers.details.push({
								phoneNumber,
								success: false,
								error: `Failed to send SMS: ${smsResult.error}`,
								userCreated,
								isRegisteredUser: false,
							});
							continue;
						}

						results.phoneNumbers.successful++;
						results.phoneNumbers.details.push({
							phoneNumber,
							success: true,
							userCreated,
							isRegisteredUser: false,
						});

						logger.info('Invitation sent via SMS', {
							eventId,
							phoneNumber: phoneNumber.replace(/\d(?=\d{4})/g, '*'),
							userId: user.id,
							userCreated,
						});
					}
				} catch (error: any) {
					results.phoneNumbers.failed++;
					results.phoneNumbers.details.push({
						phoneNumber,
						success: false,
						error: error.message,
						userCreated: false,
					});
				}
			}

			logger.info('Invitation sending completed', {
				eventId,
				inviterUserId,
				registeredUsersSuccessful: results.registeredUsers.successful,
				registeredUsersFailed: results.registeredUsers.failed,
				phoneNumbersSuccessful: results.phoneNumbers.successful,
				phoneNumbersFailed: results.phoneNumbers.failed,
			});

			return {
				success: true,
				results,
			};
		} catch (error: any) {
			logger.error('Error sending invitations', {
				error: error.message,
				eventId,
				inviterUserId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_SEND,
			};
		}
	}

	async getAttendingEvents(
		userId: string,
		page: number = 1,
		pageSize: number = 10,
		status?: EventStatus,
	): Promise<GetAttendingEventsResponse> {
		try {
			// Build where clause for accepted invitations
			const whereClause: any = {
				invitedUserId: userId,
				status: InvitationStatus.ACCEPTED,
			};

			// Filter by event status - no need for includePast since status determines if event is past
			const eventWhereClause: any = {};
			if (status) {
				eventWhereClause.status = status;
			} else {
				// Default: exclude completed and cancelled events (these are "past" events)
				eventWhereClause.status = {
					notIn: [EventStatus.COMPLETED, EventStatus.CANCELLED],
				};
			}

			if (Object.keys(eventWhereClause).length > 0) {
				whereClause.event = eventWhereClause;
			}

			// Get total count for pagination
			const total = await prisma.invitation.count({
				where: whereClause,
			});

			// Calculate pagination
			const pagination = calculatePagination(page, pageSize, total);

			// Get attending events with detailed data
			const invitations = await prisma.invitation.findMany({
				where: whereClause,
				include: {
					event: {
						include: {
							creator: {
								select: {
									name: true,
									profilePhotoUrl: true,
								},
							},
							_count: {
								select: {
									invitations: {
										where: {
											status: InvitationStatus.ACCEPTED,
										},
									},
								},
							},
						},
					},
				},
				orderBy: {
					event: {
						startDate: 'asc',
					},
				},
				skip: pagination.skip,
				take: pagination.take,
			});

			return {
				success: true,
				events: invitations.map((invitation) => ({
					id: invitation.event.id,
					title: invitation.event.title,
					description: invitation.event.description,
					startDate: invitation.event.startDate.toISOString(),
					endDate: invitation.event.endDate?.toISOString() ?? null,
					locationName: invitation.event.locationName,
					country: invitation.event.country,
					status: invitation.event.status as EventStatus,
					host: {
						name: invitation.event.creator.name,
						profilePhotoUrl: invitation.event.creator.profilePhotoUrl,
					},
					attendanceInfo: {
						acceptedAt: invitation.respondedAtUtc!.toISOString(),
						totalAttendees: invitation.event._count.invitations,
					},
				})),
				pagination,
			};
		} catch (error) {
			logger.error('Error getting attending events', {
				userId,
				page,
				pageSize,
				status,
				error,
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
		updateData: UpdateEventRequestBody,
	): Promise<EventResponse> {
		try {
			// First, verify the event exists and the user is the creator
			const existingEvent = await prisma.event.findUnique({
				where: { id: eventId },
			});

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

			// Business Rule: Cancelled or completed events can't be updated
			if (
				existingEvent.status === EventStatus.CANCELLED ||
				existingEvent.status === EventStatus.COMPLETED
			) {
				logger.debug('Update attempted on completed/cancelled event', {
					eventId,
					userId,
					status: existingEvent.status,
				});
				return {
					success: false,
					error: EVENT_ERRORS.CANNOT_UPDATE_CANCELLED,
				};
			}

			// Business Rule: Can't update status to CANCELLED (only via delete endpoint)
			if (updateData.status === EventStatus.CANCELLED) {
				logger.debug('Attempted to set status to cancelled via update', {
					eventId,
					userId,
				});
				return {
					success: false,
					error: EVENT_ERRORS.CANNOT_SET_CANCELLED,
				};
			}

			// Business Rule: Can't update to DRAFT status once published
			if (
				updateData.status === EventStatus.DRAFT &&
				existingEvent.status !== EventStatus.DRAFT
			) {
				logger.debug('Attempted to revert published event to draft', {
					eventId,
					userId,
					currentStatus: existingEvent.status,
				});
				return {
					success: false,
					error: EVENT_ERRORS.CANNOT_REVERT_TO_DRAFT,
				};
			}

			// Track fields that require notification if event is UPCOMING or ACTIVE
			const notificationFields: string[] = [];
			const shouldNotify =
				existingEvent.status === EventStatus.UPCOMING ||
				existingEvent.status === EventStatus.ACTIVE;

			// Validate and process the update data
			const processedData: any = {};

			// Validate title if provided
			if (updateData.title !== undefined) {
				if (!updateData.title.trim()) {
					logger.debug('Update failed: empty title provided', {
						eventId,
						userId,
					});
					return {
						success: false,
						error: EVENT_ERRORS.TITLE_REQUIRED,
					};
				}
				if (updateData.title.trim().length > 100) {
					logger.debug('Update failed: title too long', {
						eventId,
						userId,
						titleLength: updateData.title.trim().length,
					});
					return {
						success: false,
						error: EVENT_ERRORS.TITLE_TOO_LONG,
					};
				}
				processedData.title = updateData.title.trim();
			}

			// Process description
			if (updateData.description !== undefined) {
				processedData.description = updateData.description?.trim() || null;
			}

			// Validate and process dates
			let dateChanged = false;

			if (updateData.startDate !== undefined) {
				const startDateTime = new Date(updateData.startDate);
				if (isNaN(startDateTime.getTime())) {
					return {
						success: false,
						error: VALIDATION_ERRORS.INVALID_START_DATE_FORMAT,
					};
				}

				// All events must have future start dates
				if (startDateTime < getUtcNow()) {
					return {
						success: false,
						error: EVENT_ERRORS.START_DATE_FUTURE,
					};
				}

				processedData.startDate = startDateTime;
				if (startDateTime.getTime() !== existingEvent.startDate.getTime()) {
					dateChanged = true;
				}
			}

			if (updateData.endDate !== undefined) {
				const endDateTime = new Date(updateData.endDate);
				if (isNaN(endDateTime.getTime())) {
					return {
						success: false,
						error: VALIDATION_ERRORS.INVALID_END_DATE_FORMAT,
					};
				}

				const startDate = processedData.startDate ?? existingEvent.startDate;
				if (endDateTime <= startDate) {
					return {
						success: false,
						error: EVENT_ERRORS.END_DATE_AFTER_START,
					};
				}

				processedData.endDate = endDateTime;
				if (endDateTime.getTime() !== existingEvent.endDate?.getTime()) {
					dateChanged = true;
				}
			}

			// Add date notification if any date changed
			if (shouldNotify && dateChanged) {
				notificationFields.push('date and time');
			}

			// Process location data
			if (updateData.locationName !== undefined) {
				const newLocationName = updateData.locationName?.trim() || null;
				processedData.locationName = newLocationName;
				if (shouldNotify && newLocationName !== existingEvent.locationName) {
					notificationFields.push('location');
				}
			}

			if (updateData.locationLat !== undefined) {
				processedData.locationLat = updateData.locationLat;
				if (
					shouldNotify &&
					updateData.locationLat !== Number(existingEvent.locationLat)
				) {
					if (!notificationFields.includes('location')) {
						notificationFields.push('location');
					}
				}
			}

			if (updateData.locationLng !== undefined) {
				processedData.locationLng = updateData.locationLng;
				if (
					shouldNotify &&
					updateData.locationLng !== Number(existingEvent.locationLng)
				) {
					if (!notificationFields.includes('location')) {
						notificationFields.push('location');
					}
				}
			}

			// Resolve country from coordinates if location changed
			if (
				(updateData.locationLat !== undefined ||
					updateData.locationLng !== undefined) &&
				processedData.locationLat &&
				processedData.locationLng
			) {
				processedData.country = await reverseGeocode(
					processedData.locationLat,
					processedData.locationLng,
				);
			}

			// Process other fields

			if (updateData.visibility !== undefined) {
				processedData.visibility = updateData.visibility;
			}

			if (updateData.status !== undefined) {
				processedData.status = updateData.status;
			}

			if (updateData.timezone !== undefined) {
				processedData.timezone = updateData.timezone;
			}

			// Update the event in the database
			const updatedEvent = await prisma.event.update({
				where: { id: eventId },
				data: processedData,
			});

			// Send notification if important fields changed and event is UPCOMING/ACTIVE
			if (notificationFields.length > 0) {
				await this.sendEventUpdateNotifications(
					eventId,
					existingEvent.title,
					notificationFields,
				);
			}

			logger.info('Event updated successfully', {
				eventId,
				userId,
				updatedFields: Object.keys(processedData),
				notificationsSent: notificationFields.length > 0,
			});

			return {
				success: true,
				event: {
					id: updatedEvent.id,
					title: updatedEvent.title,
					description: updatedEvent.description,
					startDate: updatedEvent.startDate.toISOString(),
					endDate: updatedEvent.endDate?.toISOString() ?? null,
					locationName: updatedEvent.locationName,
					locationLat: Number(updatedEvent.locationLat),
					locationLng: Number(updatedEvent.locationLng),
					locationDetails: updatedEvent.locationDetails,
					country: updatedEvent.country,
					eventType: updatedEvent.eventType,
					visibility: updatedEvent.visibility as EventVisibility,
					status: updatedEvent.status as EventStatus,
					timezone: updatedEvent.timezone,
					promptsGenerated: updatedEvent.promptsGenerated,
					creatorId: updatedEvent.creatorId,
					createdAt: updatedEvent.createdAtUtc.toISOString(),
					updatedAt: updatedEvent.updatedAtUtc.toISOString(),
				},
			};
		} catch (error: any) {
			logger.error('Error updating event', {
				error: error.message,
				eventId,
				userId,
				updateData,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_UPDATE,
			};
		}
	}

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
						type: 'EVENT_INVITE', // Could create new type EVENT_UPDATED
						title: `Event Updated: ${eventTitle}`,
						body: `Event details have been updated: ${changesText}`,
						data: {
							eventId,
							updatedFields: changedFields,
							updateType: 'event_details_changed',
						},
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

	async deleteOrRemoveEvent(
		eventId: string,
		userId: string,
	): Promise<DeleteEventResponse> {
		try {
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
				logger.debug('Delete/remove attempted on non-existent event', {
					eventId,
					userId,
				});
				return { success: false, error: EVENT_ERRORS.NOT_FOUND };
			}

			const isCreator = event.creatorId === userId;

			if (isCreator) {
				return await this.handleCreatorDeletion({
					...event,
					status: event.status as any,
				});
			}

			// Verify participant relationship
			const invitation = await prisma.invitation.findFirst({
				where: { eventId, invitedUserId: userId },
			});

			if (!invitation) {
				logger.warn(
					'User attempted to delete/remove event without invitation',
					{ eventId, userId },
				);
				return { success: false, error: EVENT_ERRORS.NOT_AUTHORIZED };
			}

			return await this.handleParticipantRemoval(
				{
					...event,
					status: event.status as any,
				},
				userId,
			);
		} catch (error: any) {
			logger.error('Error in deleteOrRemoveEvent', {
				error: error.message,
				eventId,
				userId,
			});

			return { success: false, error: OPERATION_ERRORS.FAILED_TO_DELETE };
		}
	}

	private async handleCreatorDeletion(event: {
		id: string;
		title: string;
		creatorId: string;
		status: EventStatus;
		deletedAtUtc: Date | null;
	}): Promise<DeleteEventResponse> {
		switch (event.status) {
			case EventStatus.DRAFT:
				await prisma.event.delete({ where: { id: event.id } });

				logger.info('Event hard deleted (DRAFT)', {
					eventId: event.id,
					title: event.title,
				});

				return {
					success: true,
				};

			case EventStatus.UPCOMING:
				await prisma.event.update({
					where: { id: event.id },
					data: {
						status: EventStatus.CANCELLED,
						deletedAtUtc: getUtcNow(),
					},
				});

				await this.sendEventCancellationNotifications(event.id, event.title);

				logger.info('Event cancelled (UPCOMING)', {
					eventId: event.id,
					title: event.title,
				});

				return {
					success: true,
				};

			case EventStatus.ACTIVE:
				return {
					success: false,
					error: EVENT_ERRORS.CANNOT_DELETE_ONGOING,
				};

			case EventStatus.COMPLETED:
			case EventStatus.CANCELLED:
				// For completed events, cleanup user's photos before removing from gallery
				if (event.status === EventStatus.COMPLETED) {
					await this.cleanupUserPhotosFromCompletedEvent(
						event.creatorId,
						event.id,
					);
				}

				await prisma.userEventRemoval.create({
					data: {
						userId: event.creatorId,
						eventId: event.id,
					},
				});

				logger.info('Event removed from creator gallery', {
					eventId: event.id,
					title: event.title,
					status: event.status,
				});

				return {
					success: true,
				};

			default:
				return {
					success: false,
					error: EVENT_ERRORS.INVALID_STATUS_FOR_DELETION,
				};
		}
	}

	private async handleParticipantRemoval(
		event: {
			id: string;
			title: string;
			creatorId: string;
			status: EventStatus;
			deletedAtUtc: Date | null;
		},
		userId: string,
	): Promise<DeleteEventResponse> {
		switch (event.status) {
			case EventStatus.UPCOMING:
				return {
					success: false,
					error: EVENT_ERRORS.USE_REJECT_INVITATION,
				};

			case EventStatus.COMPLETED:
				// Cleanup user's photos before removing from gallery
				await this.cleanupUserPhotosFromCompletedEvent(userId, event.id);

				await prisma.$transaction([
					prisma.userEventRemoval.create({
						data: { userId, eventId: event.id },
					}),
					prisma.photoPrompt.updateMany({
						where: {
							userId,
							eventId: event.id,
							deletedAtUtc: null,
						},
						data: {
							deletedAtUtc: getUtcNow(),
						},
					}),
				]);

				logger.info('Event removed from participant gallery', {
					eventId: event.id,
					userId,
					title: event.title,
				});

				return {
					success: true,
				};

			default:
				return {
					success: false,
					error: EVENT_ERRORS.CANNOT_REMOVE_EVENT,
				};
		}
	}

	/**
	 * Cleanup user photos from completed event
	 * Shared logic for both creator and participant removal
	 */
	private async cleanupUserPhotosFromCompletedEvent(
		userId: string,
		eventId: string,
	): Promise<void> {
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

	private async sendEventCancellationNotifications(
		eventId: string,
		eventTitle: string,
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

			// Send notification to each invited user
			const notificationPromises = invitations.map((invitation) =>
				prisma.notification.create({
					data: {
						userId: invitation.invitedUserId,
						eventId,
						type: 'EVENT_INVITE', // Could create new type EVENT_CANCELLED
						title: `Event Cancelled`,
						body: `"${eventTitle}" has been cancelled by the host`,
						data: {
							eventId,
							reason: 'host_deleted',
							updateType: 'event_cancelled',
						},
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
}

export const eventsService = new EventsService();
