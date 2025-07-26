import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { InvitationStatus } from '@flow/shared/enums';
import type { RespondToInvitationResponse, GetInvitationsResponse } from '@flow/shared/responses';
import { calculatePagination, getUtcNow } from '@utilities';
import { INVITATION_ERRORS, OPERATION_ERRORS } from '@constants/messages';

export class InvitationsService {
	async getInvitations(
		userId: string,
		page: number = 1,
		pageSize: number = 10,
		status?: InvitationStatus,
		includePast: boolean = false,
	): Promise<GetInvitationsResponse> {
		try {
			// Build where clause
			logger.debug('Getting invitations for user', { userId, page, pageSize, status, includePast });
			const whereClause: any = { invitedUserId: userId };
			if (status) {
				whereClause.status = status;
			}

			// Filter past events if not included
			if (!includePast) {
				whereClause.event = {
					startDate: {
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
							startDate: true,
							locationName: true,
							coverPhotoUrl: true,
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
					respondedAt: invitation.respondedAtUtc?.toISOString() ?? null,
					createdAt: invitation.createdAtUtc.toISOString(),
					inviter: {
						name: invitation.inviterUser.name,
						profilePhotoUrl: invitation.inviterUser.profilePhotoUrl,
					},
					event: {
						id: invitation.event.id,
						title: invitation.event.title,
						startDate: invitation.event.startDate.toISOString(),
						locationName: invitation.event.locationName,
						coverPhotoUrl: invitation.event.coverPhotoUrl,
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
			logger.debug('Processing invitation response', { invitationId, response, userId });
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
							startDate: true,
							status: true,
							deletedAtUtc: true,
						},
					},
				},
			});

			if (!invitation) {
				logger.warn('User attempted to respond to non-existent or unauthorized invitation', { invitationId, userId });
				return {
					success: false,
					error: INVITATION_ERRORS.NOT_FOUND,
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
			if (event.startDate < now) {
				logger.debug('Invitation response attempted for past event', {
					invitationId,
					userId,
					eventId: event.id,
					eventStartDate: event.startDate,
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
					respondedAt: updatedInvitation.respondedAtUtc!.toISOString(),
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
}

export const invitationsService = new InvitationsService();
