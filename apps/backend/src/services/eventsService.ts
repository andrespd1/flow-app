import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { EventVisibility, EventStatus } from '@flow/shared';
import type { CreateEventRequestBody, CreateEventResponse, GetUserEventsResponse, GetEventDetailsResponse, GetUserInvitationsResponse, WeatherData, InvitationStatus } from '@flow/shared';
import { weatherService } from './weatherService';
import { reverseGeocode } from '@config/openweathermap';
import { openaiService } from './openaiService';

export class EventsService {
	async createEvent(
		userId: string,
		eventData: CreateEventRequestBody,
	): Promise<CreateEventResponse> {
		try {
			const {
				title,
				description,
				startDate,
				endDate,
				locationName,
				locationLat,
				locationLng,
				coverPhotoUrl,
				visibility = EventVisibility.FRIENDS,
			} = eventData;

			if (!title.trim()) {
				return {
					success: false,
					error: 'Event title is required',
				};
			}

			if (title.trim().length > 100) {
				return {
					success: false,
					error: 'Event title must be less than 100 characters',
				};
			}

			const startDateTime = new Date(startDate);
			if (isNaN(startDateTime.getTime())) {
				return {
					success: false,
					error: 'Invalid start date format',
				};
			}

			if (startDateTime < new Date()) {
				return {
					success: false,
					error: 'Event start date must be in the future',
				};
			}

			let endDateTime: Date | undefined;
			if (endDate) {
				endDateTime = new Date(endDate);
				if (isNaN(endDateTime.getTime())) {
					return {
						success: false,
						error: 'Invalid end date format',
					};
				}

				if (endDateTime <= startDateTime) {
					return {
						success: false,
						error: 'Event end date must be after start date',
					};
				}
			}

			const user = await prisma.user.findUnique({
				where: { id: userId },
			});

			if (!user) {
				return {
					success: false,
					error: 'User not found',
				};
			}

			// Classify the event using AI
			const eventType = await openaiService.classifyEvent(
				title.trim(),
				startDateTime,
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
					startDate: startDateTime,
					endDate: endDateTime,
					locationName: locationName?.trim(),
					locationLat: locationLat,
					locationLng: locationLng,
					country: country,
					coverPhotoUrl: coverPhotoUrl ?? null,
					eventType,
					visibility,
					status: EventStatus.UPCOMING,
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
					locationLat: event.locationLat ? Number(event.locationLat) : null,
					locationLng: event.locationLng ? Number(event.locationLng) : null,
					country: event.country,
					coverPhotoUrl: event.coverPhotoUrl,
					eventType: event.eventType,
					visibility: event.visibility as EventVisibility,
					status: event.status as EventStatus,
					creatorId: event.creatorId,
					createdAt: event.createdAt.toISOString(),
					updatedAt: event.updatedAt.toISOString(),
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
				error: 'Failed to create event',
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
				// Note: eventType is included by default in the base event query
			});

			if (!event) {
				return {
					success: false,
					error: 'Event not found',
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
					locationLat: event.locationLat ? Number(event.locationLat) : null,
					locationLng: event.locationLng ? Number(event.locationLng) : null,
					country: event.country,
					coverPhotoUrl: event.coverPhotoUrl,
					eventType: event.eventType,
					visibility: event.visibility as EventVisibility,
					status: event.status as EventStatus,
					creatorId: event.creatorId,
					createdAt: event.createdAt.toISOString(),
					updatedAt: event.updatedAt.toISOString(),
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
				error: 'Failed to get event details',
			};
		}
	}

	async getUserEvents(
		userId: string,
		page: number = 1,
		pageSize: number = 10,
	): Promise<GetUserEventsResponse> {
		try {
			const skip = (page - 1) * pageSize;

			// Get total count for pagination
			const total = await prisma.event.count({
				where: { creatorId: userId },
			});

			// Get events with pagination
			const events = await prisma.event.findMany({
				where: { creatorId: userId },
				orderBy: { createdAt: 'desc' },
				skip,
				take: pageSize,
			});

			const totalPages = Math.ceil(total / pageSize);

			return {
				success: true,
				events: events.map(event => ({
					id: event.id,
					title: event.title,
					description: event.description,
					startDate: event.startDate.toISOString(),
					endDate: event.endDate?.toISOString() ?? null,
					locationName: event.locationName,
					country: event.country,
					coverPhotoUrl: event.coverPhotoUrl,
					visibility: event.visibility as EventVisibility,
					status: event.status as EventStatus,
					creatorId: event.creatorId,
				})),
				pagination: {
					page,
					pageSize,
					total,
					totalPages,
					hasNext: page < totalPages,
					hasPrev: page > 1,
				},
			};
		} catch (error: any) {
			logger.error('Error getting user events', {
				error: error.message,
				userId,
				page,
				pageSize,
			});

			return {
				success: false,
				error: 'Failed to get user events',
			};
		}
	}

	async getUserInvitations(
		userId: string,
		page: number = 1,
		pageSize: number = 10,
		status?: InvitationStatus,
	): Promise<GetUserInvitationsResponse> {
		try {
			const skip = (page - 1) * pageSize;

			// Build where clause with optional status filter
			const whereClause: any = { invitedUserId: userId };
			if (status) {
				whereClause.status = status;
			}

			// Get total count for pagination
			const total = await prisma.invitation.count({
				where: whereClause,
			});

			// Get invitations with pagination
			const invitations = await prisma.invitation.findMany({
				where: whereClause,
				include: {
					event: true,
					inviterUser: {
						select: {
							id: true,
							name: true,
							profilePhotoUrl: true,
						},
					},
				},
				orderBy: { createdAt: 'desc' },
				skip,
				take: pageSize,
			});

			const totalPages = Math.ceil(total / pageSize);

			return {
				success: true,
				invitations: invitations.map(invitation => ({
					id: invitation.id,
					status: invitation.status as InvitationStatus,
					respondedAt: invitation.respondedAt?.toISOString() ?? null,
					createdAt: invitation.createdAt.toISOString(),
					inviter: invitation.inviterUser,
					event: {
						id: invitation.event.id,
						title: invitation.event.title,
						description: invitation.event.description,
						startDate: invitation.event.startDate.toISOString(),
						endDate: invitation.event.endDate?.toISOString() ?? null,
						locationName: invitation.event.locationName,
						country: invitation.event.country,
						coverPhotoUrl: invitation.event.coverPhotoUrl,
						visibility: invitation.event.visibility as EventVisibility,
						status: invitation.event.status as EventStatus,
						creatorId: invitation.event.creatorId,
					},
				})),
				pagination: {
					page,
					pageSize,
					total,
					totalPages,
					hasNext: page < totalPages,
					hasPrev: page > 1,
				},
			};
		} catch (error: any) {
			logger.error('Error getting user invitations', {
				error: error.message,
				userId,
				page,
				pageSize,
				status,
			});

			return {
				success: false,
				error: 'Failed to get user invitations',
			};
		}
	}
}

export const eventsService = new EventsService();
