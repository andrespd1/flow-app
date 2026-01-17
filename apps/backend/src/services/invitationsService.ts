import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { EventStatus, InvitationStatus, NotificationsVerb, NotificationType } from '@flow/shared/enums';
import type {
	RespondToInvitationResponse,
	GetInvitationsResponse,
	SendInvitationsResponse,
	ResendInvitationResponse,
	RevokeInvitationResponse,
} from '@flow/shared/responses';
import {
	calculatePagination,
	getUtcNow,
	validatePhoneNumber,
	convertToUtc,
	generateDefaultUsername,
} from '@utilities';
import { INVITATION_ERRORS, OPERATION_ERRORS, USER_ERRORS } from '@constants/messages';
import { SendInvitationsRequest } from '@flow/shared/requests';
import { sendSMS } from '@src/config/twilio-verifier';
import { DateTime } from 'luxon';

export class InvitationsService {
	async sendInvitations(
		eventId: string,
		inviter: { userId: string; phoneNumber: string },
		invitationList: Partial<Pick<SendInvitationsRequest, 'userIds' | 'phoneNumbers'>>,
	): Promise<SendInvitationsResponse> {
		try {
			// Validate event exists and get all necessary fields for business rule validation
			const event = await prisma.event.findUnique({
				where: { id: eventId },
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
					creatorId: true,
					status: true,
					deletedAtUtc: true,
				},
			});

			if (!event) {
				return {
					success: false,
					error: INVITATION_ERRORS.EVENT_NOT_FOUND,
				};
			}

			// Business Rule: Only event creator can send invitations
			if (event.creatorId !== inviter.userId) {
				logger.warn('Non-creator attempted to send invitations', {
					eventId,
					inviter: inviter.userId,
					actualCreatorId: event.creatorId,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.ONLY_CREATOR_CAN_INVITE,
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
					error: INVITATION_ERRORS.CANNOT_INVITE_TO_DELETED,
				};
			}

			// Business Rule: Cannot send invitations based on event status
			switch (event.status) {
				case EventStatus.DRAFT:
					logger.debug('Invitation attempt to draft event', {
						eventId,
						inviter: inviter.userId,
					});
					return {
						success: false,
						error: INVITATION_ERRORS.CANNOT_INVITE_TO_DRAFT,
					};
				case EventStatus.CANCELLED:
					logger.debug('Invitation attempt to cancelled event', {
						eventId,
						inviter: inviter.userId,
					});
					return {
						success: false,
						error: INVITATION_ERRORS.CANNOT_INVITE_TO_CANCELLED,
					};
				case EventStatus.COMPLETED:
					logger.debug('Invitation attempt to completed event', {
						eventId,
						inviter: inviter.userId,
					});
					return {
						success: false,
						error: INVITATION_ERRORS.CANNOT_INVITE_TO_COMPLETED,
					};
				case EventStatus.ACTIVE:
					logger.debug('Invitation attempt to active event', {
						eventId,
						inviter: inviter.userId,
					});
					return {
						success: false,
						error: INVITATION_ERRORS.CANNOT_INVITE_TO_ACTIVE,
					};
			}

			// Business Rule: Cannot send invitations to past events
			if (event.startDateUtc < getUtcNow()) {
				logger.debug('Invitation attempt to past event', {
					eventId,
					startDateUtc: event.startDateUtc,
					timezone: event.timezone,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.CANNOT_INVITE_TO_PAST,
				};
			}

			const { userIds = [], phoneNumbers = [] } = invitationList;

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
					error: INVITATION_ERRORS.TOO_MANY_INVITATIONS,
				};
			}

			// Business Rule: Require at least one invitation
			if (totalInvitations === 0) {
				return {
					success: false,
					error: INVITATION_ERRORS.EMPTY_INVITATION_LIST,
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
					if (userId === inviter.userId) {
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
							status: { not: InvitationStatus.HOST },
						},
					});

					if (existingInvitation && !existingInvitation?.revokedAtUtc) {
						results.registeredUsers.failed++;
						results.registeredUsers.details.push({
							userId,
							success: false,
							error: USER_ERRORS.ALREADY_INVITED,
						});
						continue;
					}

					// Create invitation
					await prisma.invitation.upsert({
						where: {
							eventId_invitedUserId: { eventId, invitedUserId: userId },
						},
						create: {
							eventId,
							invitedUserId: userId,
							inviterUserId: inviter.userId,
							lastAttemptSentAtUtc: getUtcNow(),
						},
						update: {
							revokedAtUtc: null,
							lastAttemptSentAtUtc: getUtcNow(),
							inviterUserId: inviter.userId,
						},
					});

					// Create notification
					await prisma.notification.create({
						data: {
							userId,
							eventId,
							type: NotificationType.INVITATIONS,
							title: 'flow.notifications.invitations.received.title',
							body: event.locationPlace?.displayName
								? 'flow.notifications.invitations.received.bodyWithLocation'
								: 'flow.notifications.invitations.received.bodyWithoutLocation',
							data: {
								type: NotificationType.INVITATIONS,
								verb: NotificationsVerb.INVITE_RECEIVED,
								version: 1,
								translationParams: {
									eventTitle: event.title,
									locationName: event.locationPlace?.displayName || '',
									eventDate: event.startDateUtc.toLocaleDateString(),
								},
							},
							scheduledForUtc: getUtcNow(),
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
						inviter: inviter.userId,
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
					if (phoneNumber === inviter.phoneNumber) {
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

					if (user) {
						isRegisteredUser = !!(user.name.trim() || user._count.pushTokens > 0 || user.profilePhotoUrl);
					} else {
						// Create user if doesn't exist
						user = await prisma.user.create({
							data: {
								phoneNumber,
								name: '', // Empty name for unregistered users
								username: generateDefaultUsername(),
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
							phoneNumber: phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
							userId: user.id,
						});
					}

					// Check if invitation already exists
					const existingInvitation = await prisma.invitation.findFirst({
						where: {
							eventId,
							invitedUserId: user.id,
							status: { not: InvitationStatus.HOST },
						},
					});

					if (existingInvitation && !existingInvitation?.revokedAtUtc) {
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
					await prisma.invitation.upsert({
						where: {
							eventId_invitedUserId: { eventId, invitedUserId: user.id },
						},
						create: {
							eventId,
							invitedUserId: user.id,
							inviterUserId: inviter.userId,
							lastAttemptSentAtUtc: getUtcNow(),
						},
						update: {
							revokedAtUtc: null,
							lastAttemptSentAtUtc: getUtcNow(),
							inviterUserId: inviter.userId,
						},
					});

					if (isRegisteredUser) {
						// For registered users, create notification instead of sending SMS
						await prisma.notification.create({
							data: {
								userId: user.id,
								eventId,
								type: NotificationType.INVITATIONS,
								title: 'flow.notifications.invitations.received.title',
								body: event.locationPlace?.displayName
									? 'flow.notifications.invitations.received.bodyWithLocation'
									: 'flow.notifications.invitations.received.bodyWithoutLocation',
								data: {
									type: NotificationType.INVITATIONS,
									verb: NotificationsVerb.INVITE_RECEIVED,
									version: 1,
									translationParams: {
										eventTitle: event.title,
										locationName: event.locationPlace?.displayName || '',
										eventDate: event.startDateUtc.toLocaleDateString(),
									},
								},
								scheduledForUtc: getUtcNow(),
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
							phoneNumber: phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
							userId: user.id,
							userCreated,
						});
					} else {
						if (process.env.CURRENT_ENV !== 'production') {
							results.phoneNumbers.successful++;
							results.phoneNumbers.details.push({
								phoneNumber,
								success: true,
								userCreated,
								isRegisteredUser: false,
							});
							continue;
						}
						// For unregistered users, send SMS
						const locationName = event.locationPlace?.displayName ?? '';
						const smsMessage = `🎉 You're invited to "${
							event.title
						}"! ${locationName} 📅 ${event.startDateUtc.toLocaleDateString()}`;

						const downloadAppMessage =
							'\n\nDownload Flow to join the event and see all the details: https://joinflow.app/download';

						const smsResult = await sendSMS(
							phoneNumber,
							process.env.CURRENT_ENV === 'production' ? smsMessage + downloadAppMessage : smsMessage,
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
							phoneNumber: phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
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
				inviter: inviter.userId,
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
				inviter: inviter.userId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_SEND,
			};
		}
	}

	async getInvitations(
		userId: string,
		page: number = 1,
		pageSize: number = 10,
		status?: InvitationStatus,
		includePast: boolean = false,
	): Promise<GetInvitationsResponse> {
		try {
			// Build where clause
			logger.debug('Getting invitations for user', {
				userId,
				page,
				pageSize,
				status,
				includePast,
			});
			const whereClause: any = {
				invitedUserId: userId,
				status: { not: InvitationStatus.HOST },
			};
			if (status) {
				whereClause.status = status;
			}

			// Filter past events if not included
			if (!includePast) {
				whereClause.event = {
					startDateUtc: {
						gte: getUtcNow(),
					},
				};
			}

			// Get total count for pagination
			const total = await prisma.invitation.count({
				where: whereClause,
			});

			// Calculate pagination
			const pagination = calculatePagination(page, pageSize, total);

			// Get invitations with minimal event data
			const invitations = await prisma.invitation.findMany({
				where: whereClause,
				include: {
					inviterUser: {
						select: {
							name: true,
							profilePhotoUrl: true,
						},
					},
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
						},
					},
				},
				orderBy: { createdAtUtc: 'desc' },
				skip: pagination.skip,
				take: pagination.take,
			});

			return {
				success: true,
				invitations: invitations.map((invitation) => ({
					id: invitation.id,
					status: invitation.status as InvitationStatus,
					respondedAtUtc: invitation.respondedAtUtc?.toISOString() ?? null,
					createdAtUtc: invitation.createdAtUtc.toISOString(),
					inviter: {
						name: invitation.inviterUser.name,
						profilePhotoUrl: invitation.inviterUser.profilePhotoUrl,
					},
					event: {
						id: invitation.event.id,
						title: invitation.event.title,
						startDateUtc: invitation.event.startDateUtc.toISOString(),
						timezone: invitation.event.timezone,
						locationPlace: {
							displayName: invitation.event.locationPlace.displayName,
						},
					},
				})),
				pagination,
			};
		} catch (error) {
			logger.error('Error getting invitations', {
				userId,
				page,
				pageSize,
				status,
				includePast,
				error,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET,
			};
		}
	}

	async respondToInvitation(
		invitationId: string,
		response: InvitationStatus.ACCEPTED | InvitationStatus.DECLINED,
		userId: string,
	): Promise<RespondToInvitationResponse> {
		try {
			// Find the invitation with event details and verify it belongs to the authenticated user
			logger.debug('Processing invitation response', {
				invitationId,
				response,
				userId,
			});
			const invitation = await prisma.invitation.findFirst({
				where: {
					id: invitationId,
					invitedUserId: userId,
				},
				include: {
					event: {
						select: {
							id: true,
							title: true,
							startDateUtc: true,
							timezone: true,
							status: true,
							deletedAtUtc: true,
						},
					},
				},
			});

			if (!invitation) {
				logger.warn('User attempted to respond to non-existent or unauthorized invitation', {
					invitationId,
					userId,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.NOT_FOUND,
				};
			}

			// Business Rule: Cannot respond to HOST invitations
			if (invitation.status === InvitationStatus.HOST) {
				logger.warn('User attempted to respond to HOST invitation', {
					invitationId,
					userId,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.CANNOT_RESPOND_TO_HOST,
				};
			}

			// Business Rule: Cannot respond to invitations for invalid events
			const event = invitation.event;
			const now = getUtcNow();

			// Check if event has been deleted
			if (event.deletedAtUtc) {
				logger.debug('Invitation response attempted for deleted event', {
					invitationId,
					userId,
					eventId: event.id,
					deletedAt: event.deletedAtUtc,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.EVENT_NO_LONGER_AVAILABLE,
				};
			}

			// Check if event is cancelled or completed
			if (event.status === 'CANCELLED' || event.status === 'COMPLETED') {
				logger.debug('Invitation response attempted for cancelled/completed event', {
					invitationId,
					userId,
					eventId: event.id,
					eventStatus: event.status,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.EVENT_NO_LONGER_AVAILABLE,
				};
			}

			// Check if event has already started
			const eventStartUtc = convertToUtc(DateTime.fromJSDate(event.startDateUtc), event.timezone);
			if (eventStartUtc < now) {
				logger.debug('Invitation response attempted for past event', {
					invitationId,
					userId,
					eventId: event.id,
					eventStartDate: event.startDateUtc,
					timezone: event.timezone,
					currentTime: now,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.EVENT_NO_LONGER_AVAILABLE,
				};
			}

			// Update the invitation (users can change their response until event starts)
			const updatedInvitation = await prisma.invitation.update({
				where: {
					id: invitationId,
				},
				data: {
					status: response,
					respondedAtUtc: getUtcNow(),
				},
			});

			const user = await prisma.user.findUnique({ where: { id: userId } });

			if (user) {
				await prisma.notification.create({
					data: {
						userId: invitation.inviterUserId,
						eventId: event.id,
						type: NotificationType.INVITATIONS,
						title: 'flow.notifications.invitations.responded.title',
						body: 'flow.notifications.invitations.responded.body',
						data: {
							type: NotificationType.INVITATIONS,
							verb: NotificationsVerb.INVITE_RESPONDED,
							version: 1,
							translationParams: {
								userName: user.name,
								response: response.toLowerCase(),
								eventTitle: event.title,
							},
						},
						scheduledForUtc: getUtcNow(),
					},
				});
			}

			logger.info('Invitation response recorded', {
				invitationId,
				response,
				userId,
				eventId: event.id,
				eventTitle: event.title,
				previousStatus: invitation.status,
			});

			return {
				success: true,
				invitation: {
					id: updatedInvitation.id,
					status: updatedInvitation.status as InvitationStatus,
					respondedAtUtc: updatedInvitation.respondedAtUtc!.toISOString(),
				},
			};
		} catch (error) {
			logger.error('Error responding to invitation', {
				invitationId,
				response,
				userId,
				error,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_UPDATE,
			};
		}
	}

	async resendInvitation(invitationId: string, userId: string): Promise<ResendInvitationResponse> {
		try {
			logger.info('Resend invitation initiated', {
				invitationId,
				userId,
			});

			// Find the invitation with event and user details
			const invitation = await prisma.invitation.findUnique({
				where: { id: invitationId },
				include: {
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
							creatorId: true,
							status: true,
							deletedAtUtc: true,
						},
					},
					invitedUser: {
						select: {
							id: true,
							phoneNumber: true,
							name: true,
							profilePhotoUrl: true,
							_count: {
								select: {
									pushTokens: true,
								},
							},
						},
					},
				},
			});

			if (!invitation) {
				logger.warn('Resend attempted on non-existent invitation', {
					invitationId,
					userId,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.NOT_FOUND,
				};
			}

			// Business Rule: Cannot resend HOST invitations
			if (invitation.status === InvitationStatus.HOST) {
				logger.warn('Attempted to resend HOST invitation', {
					invitationId,
					userId,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.CANNOT_RESEND_HOST,
				};
			}

			// Business Rule: Only event creator can resend invitations
			if (invitation.event.creatorId !== userId) {
				logger.warn('Non-creator attempted to resend invitation', {
					invitationId,
					userId,
					eventId: invitation.event.id,
					actualCreatorId: invitation.event.creatorId,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.ONLY_CREATOR_CAN_INVITE,
				};
			}

			// Business Rule: Cannot resend invitations for deleted events
			if (invitation.event.deletedAtUtc) {
				logger.debug('Resend attempt for deleted event', {
					invitationId,
					eventId: invitation.event.id,
					deletedAt: invitation.event.deletedAtUtc,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.CANNOT_INVITE_TO_DELETED,
				};
			}

			// Business Rule: Cannot resend invitations based on event status
			const eventStatus = invitation.event.status as EventStatus;
			if (eventStatus !== EventStatus.UPCOMING) {
				logger.debug('Resend attempt for invalid event status', {
					invitationId,
					eventId: invitation.event.id,
					status: eventStatus,
				});

				switch (eventStatus) {
					case EventStatus.DRAFT:
						return { success: false, error: INVITATION_ERRORS.CANNOT_INVITE_TO_DRAFT };
					case EventStatus.CANCELLED:
						return { success: false, error: INVITATION_ERRORS.CANNOT_INVITE_TO_CANCELLED };
					case EventStatus.COMPLETED:
						return { success: false, error: INVITATION_ERRORS.CANNOT_INVITE_TO_COMPLETED };
					case EventStatus.ACTIVE:
						return { success: false, error: INVITATION_ERRORS.CANNOT_INVITE_TO_ACTIVE };
				}
			}

			// Business Rule: Cannot resend invitations to past events
			const eventStartUtc = convertToUtc(
				DateTime.fromJSDate(invitation.event.startDateUtc),
				invitation.event.timezone,
			);
			if (eventStartUtc < getUtcNow()) {
				logger.debug('Resend attempt for past event', {
					invitationId,
					eventId: invitation.event.id,
					startDateUtc: invitation.event.startDateUtc,
					timezone: invitation.event.timezone,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.CANNOT_INVITE_TO_PAST,
				};
			}

			// Business Rule: Cannot resend if invitation has been responded to
			if (
				invitation.status === InvitationStatus.ACCEPTED ||
				invitation.status === InvitationStatus.DECLINED
			) {
				logger.debug('Resend attempt for already responded invitation', {
					invitationId,
					status: invitation.status,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.ALREADY_RESPONDED,
				};
			}

			// Business Rule: Maximum 3 attempts
			if (invitation.attempts >= 3) {
				logger.debug('Resend attempt exceeded maximum attempts', {
					invitationId,
					attempts: invitation.attempts,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.MAX_ATTEMPTS_REACHED,
				};
			}

			// Business Rule: Must wait at least 15 minutes between attempts
			const now = getUtcNow();
			const timeSinceLastAttempt = now.getTime() - invitation.lastAttemptSentAtUtc.getTime();
			const fifteenMinutesInMs = 15 * 60 * 1000;

			if (timeSinceLastAttempt < fifteenMinutesInMs) {
				const minutesLeft = Math.ceil((fifteenMinutesInMs - timeSinceLastAttempt) / (60 * 1000));
				logger.debug('Resend attempt too soon', {
					invitationId,
					timeSinceLastAttempt,
					minutesLeft,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.TOO_SOON_TO_RESEND,
				};
			}

			// Update invitation attempts and timestamp
			const updatedInvitation = await prisma.invitation.update({
				where: { id: invitationId },
				data: {
					attempts: invitation.attempts + 1,
					lastAttemptSentAtUtc: now,
				},
			});

			const user = invitation.invitedUser;
			const event = invitation.event;

			// Determine if user is registered (has name, profile photo, or push tokens)
			const isRegisteredUser = !!(user.name.trim() || user._count.pushTokens > 0 || user.profilePhotoUrl);

			if (isRegisteredUser) {
				// For registered users, create notification
				await prisma.notification.create({
					data: {
						userId: user.id,
						eventId: event.id,
						type: NotificationType.INVITATIONS,
						title: 'flow.notifications.invitations.reminder.title',
						body: event.locationPlace?.displayName
							? 'flow.notifications.invitations.reminder.bodyWithLocation'
							: 'flow.notifications.invitations.reminder.bodyWithoutLocation',
						data: {
							type: NotificationType.INVITATIONS,
							verb: NotificationsVerb.INVITE_RECEIVED,
							version: 1,
							translationParams: {
								eventTitle: event.title,
								locationName: event.locationPlace?.displayName || '',
								eventDate: event.startDateUtc.toLocaleDateString(),
							},
						},
						scheduledForUtc: getUtcNow(),
					},
				});

				logger.info('Invitation resent to registered user via notification', {
					invitationId,
					userId: user.id,
					eventId: event.id,
					attempts: updatedInvitation.attempts,
				});
			} else {
				// For unregistered users, send SMS
				const locationName = event.locationPlace?.displayName ?? '';
				const smsMessage = `🔔 Reminder: You're invited to "${
					event.title
				}"! ${locationName} 📅 ${event.startDateUtc.toLocaleDateString()}`;

				const downloadAppMessage = '\n\nDownload Flow to join the event: https://joinflow.app/download';

				const smsResult = await sendSMS(
					user.phoneNumber,
					process.env.CURRENT_ENV === 'production' ? smsMessage + downloadAppMessage : smsMessage,
				);

				if (!smsResult.success) {
					logger.error('Failed to send resend SMS', {
						invitationId,
						phoneNumber: user.phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
						error: smsResult.error,
					});
					return {
						success: false,
						error: `Failed to send SMS: ${smsResult.error}`,
					};
				}

				logger.info('Invitation resent via SMS', {
					invitationId,
					phoneNumber: user.phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
					eventId: event.id,
					attempts: updatedInvitation.attempts,
				});
			}

			return {
				success: true,
				invitation: {
					id: updatedInvitation.id,
					attempts: updatedInvitation.attempts,
					lastAttemptSentAtUtc: updatedInvitation.lastAttemptSentAtUtc.toISOString(),
				},
			};
		} catch (error: any) {
			logger.error('Error resending invitation', {
				error: error.message,
				invitationId,
				userId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_SEND,
			};
		}
	}

	async revokeInvitation(invitationId: string, userId: string): Promise<RevokeInvitationResponse> {
		try {
			logger.info('Revoke invitation initiated', {
				invitationId,
				userId,
			});

			// Find the invitation with event details
			const invitation = await prisma.invitation.findUnique({
				where: { id: invitationId },
				include: {
					event: {
						select: {
							id: true,
							title: true,
							startDateUtc: true,
							timezone: true,
							creatorId: true,
							status: true,
							deletedAtUtc: true,
						},
					},
					invitedUser: {
						select: {
							id: true,
							name: true,
						},
					},
				},
			});

			if (!invitation) {
				logger.warn('Revoke attempted on non-existent invitation', {
					invitationId,
					userId,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.NOT_FOUND,
				};
			}

			// Business Rule: Cannot revoke HOST invitations
			if (invitation.status === InvitationStatus.HOST) {
				logger.warn('Attempted to revoke HOST invitation', {
					invitationId,
					userId,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.CANNOT_REVOKE_HOST,
				};
			}

			// Business Rule: Only event creator can revoke invitations
			if (invitation.event.creatorId !== userId) {
				logger.warn('Non-creator attempted to revoke invitation', {
					invitationId,
					userId,
					eventId: invitation.event.id,
					actualCreatorId: invitation.event.creatorId,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.ONLY_CREATOR_CAN_INVITE,
				};
			}

			// Business Rule: Cannot revoke already revoked invitations
			if (invitation.revokedAtUtc) {
				logger.debug('Revoke attempt on already revoked invitation', {
					invitationId,
					revokedAt: invitation.revokedAtUtc,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.ALREADY_REVOKED,
				};
			}

			// Business Rule: Cannot revoke invitations for deleted events
			if (invitation.event.deletedAtUtc) {
				logger.debug('Revoke attempt for deleted event', {
					invitationId,
					eventId: invitation.event.id,
					deletedAt: invitation.event.deletedAtUtc,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.CANNOT_INVITE_TO_DELETED,
				};
			}

			// Business Rule: Cannot revoke accepted invitations (they're already participating)
			if (invitation.status === InvitationStatus.ACCEPTED) {
				logger.debug('Revoke attempt on accepted invitation', {
					invitationId,
					status: invitation.status,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.CANNOT_REVOKE_ACCEPTED,
				};
			}

			// Business Rule: Cannot revoke invitations for past events
			const eventStartUtc = convertToUtc(
				DateTime.fromJSDate(invitation.event.startDateUtc),
				invitation.event.timezone,
			);
			if (eventStartUtc < getUtcNow()) {
				logger.debug('Revoke attempt for past event', {
					invitationId,
					eventId: invitation.event.id,
					startDateUtc: invitation.event.startDateUtc,
					timezone: invitation.event.timezone,
				});
				return {
					success: false,
					error: INVITATION_ERRORS.CANNOT_REVOKE_PAST_EVENT,
				};
			}

			// Revoke the invitation
			const now = getUtcNow();
			const updatedInvitation = await prisma.invitation.update({
				where: { id: invitationId },
				data: {
					revokedAtUtc: now,
				},
			});

			// Optionally send notification to invited user about revocation
			if (invitation.status === InvitationStatus.PENDING) {
				await prisma.notification.create({
					data: {
						userId: invitation.invitedUser.id,
						eventId: invitation.event.id,
						type: NotificationType.INVITATIONS,
						title: 'flow.notifications.invitations.revoked.title',
						body: 'flow.notifications.invitations.revoked.body',
						data: {
							type: NotificationType.INVITATIONS,
							verb: NotificationsVerb.INVITE_REVOKED,
							version: 1,
							translationParams: {
								eventTitle: invitation.event.title,
							},
						},
					},
				});

				logger.info('Revocation notification sent to invited user', {
					invitationId,
					eventId: invitation.event.id,
					invitedUserId: invitation.invitedUser.id,
				});
			}

			logger.info('Invitation revoked successfully', {
				invitationId,
				userId,
				eventId: invitation.event.id,
				invitedUserId: invitation.invitedUser.id,
				previousStatus: invitation.status,
			});

			return {
				success: true,
				invitation: {
					id: updatedInvitation.id,
					revokedAtUtc: updatedInvitation.revokedAtUtc!.toISOString(),
				},
			};
		} catch (error: any) {
			logger.error('Error revoking invitation', {
				error: error.message,
				invitationId,
				userId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_DELETE,
			};
		}
	}
}

export const invitationsService = new InvitationsService();
