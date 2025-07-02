import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { EventVisibility, EventStatus, InvitationStatus } from '@flow/shared';
import type {
	CreateEventRequestBody,
	EventResponse,
	GetHostedEventsResponse,
	GetEventDetailsResponse,
	GetAttendingEventsResponse,
	WeatherData,
	SendInvitationsRequest,
	SendInvitationsResponse,
	UpdateEventRequestBody,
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
				return {
					success: false,
					error: 'Event not found',
				};
			}

			if (existingEvent.creatorId !== userId) {
				return {
					success: false,
					error: 'Not authorized to update this event',
				};
			}

			// Business Rule: Cancelled or completed events can't be updated
			if (
				existingEvent.status === EventStatus.CANCELLED ||
				existingEvent.status === EventStatus.COMPLETED
			) {
				return {
					success: false,
					error: 'Cannot update cancelled or completed events',
				};
			}

			// Business Rule: Can't update status to CANCELLED (only via delete endpoint)
			if (updateData.status === EventStatus.CANCELLED) {
				return {
					success: false,
					error:
						'Cannot set status to cancelled. Use delete endpoint to cancel events',
				};
			}

			// Business Rule: Can't update to DRAFT status once published
			if (
				updateData.status === EventStatus.DRAFT &&
				existingEvent.status !== EventStatus.DRAFT
			) {
				return {
					success: false,
					error: 'Cannot change published event back to draft status',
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
					return {
						success: false,
						error: 'Event title cannot be empty',
					};
				}
				if (updateData.title.trim().length > 100) {
					return {
						success: false,
						error: 'Event title must be less than 100 characters',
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
						error: 'Invalid start date format',
					};
				}

				// All events must have future start dates
				if (startDateTime < new Date()) {
					return {
						success: false,
						error: 'Event start date must be in the future',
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
						error: 'Invalid end date format',
					};
				}

				const startDate = processedData.startDate ?? existingEvent.startDate;
				if (endDateTime <= startDate) {
					return {
						success: false,
						error: 'Event end date must be after start date',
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
			if (updateData.coverPhotoUrl !== undefined) {
				processedData.coverPhotoUrl = updateData.coverPhotoUrl || null;
			}

			if (updateData.visibility !== undefined) {
				processedData.visibility = updateData.visibility;
			}

			if (updateData.status !== undefined) {
				processedData.status = updateData.status;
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
					locationLat: updatedEvent.locationLat
						? Number(updatedEvent.locationLat)
						: null,
					locationLng: updatedEvent.locationLng
						? Number(updatedEvent.locationLng)
						: null,
					country: updatedEvent.country,
					coverPhotoUrl: updatedEvent.coverPhotoUrl,
					eventType: updatedEvent.eventType,
					visibility: updatedEvent.visibility as EventVisibility,
					status: updatedEvent.status as EventStatus,
					creatorId: updatedEvent.creatorId,
					createdAt: updatedEvent.createdAt.toISOString(),
					updatedAt: updatedEvent.updatedAt.toISOString(),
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
				error: 'Failed to update event',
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
}

export const eventsService = new EventsService();
