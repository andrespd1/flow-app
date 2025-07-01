import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { EventVisibility, EventStatus, InvitationStatus } from '@flow/shared';
import type {
	CreateEventRequestBody,
	CreateEventResponse,
	GetHostedEventsResponse,
	GetEventDetailsResponse,
	GetAttendingEventsResponse,
	WeatherData,
	SendInvitationsRequest,
	SendInvitationsResponse,
} from '@flow/shared';
import { weatherService } from './weatherService';
import { reverseGeocode } from '@config/openweathermap';
import { openaiService } from './openaiService';
import { sendSMS } from '@config/twilio-verifier';
import { calculatePagination, validatePhoneNumber } from '@utilities';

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
				orderBy: { createdAt: 'desc' },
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
					coverPhotoUrl: event.coverPhotoUrl,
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
				error: 'Failed to get user events',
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
			// Validate event exists and user is the creator
			const event = await prisma.event.findUnique({
				where: { id: eventId },
				select: {
					id: true,
					title: true,
					startDate: true,
					locationName: true,
					creatorId: true,
				},
			});

			if (!event) {
				return {
					success: false,
					error: 'Event not found',
				};
			}

			if (event.creatorId !== inviterUserId) {
				return {
					success: false,
					error: 'Only the event creator can send invitations',
				};
			}

			const { userIds = [], phoneNumbers = [] } = request;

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
							error: 'Event owner cannot invite themselves',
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
							error: 'User not found',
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
							error: 'User already invited',
						});
						continue;
					}

					// Create invitation
					await prisma.invitation.create({
						data: {
							eventId,
							invitedUserId: userId,
							inviterUserId,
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
							error: 'Event owner cannot invite themselves',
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
							user.profilePhotoUrl ||
							user._count.pushTokens > 0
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
							error: 'User already invited',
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
				error: 'Failed to send invitations',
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
					coverPhotoUrl: invitation.event.coverPhotoUrl,
					status: invitation.event.status as EventStatus,
					host: {
						name: invitation.event.creator.name,
						profilePhotoUrl: invitation.event.creator.profilePhotoUrl,
					},
					attendanceInfo: {
						acceptedAt: invitation.respondedAt!.toISOString(),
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
				error: 'Failed to get attending events',
			};
		}
	}
}

export const eventsService = new EventsService();
