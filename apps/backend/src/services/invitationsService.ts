import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { InvitationStatus } from '@flow/shared';
import type { RespondToInvitationResponse, GetInvitationsResponse } from '@flow/shared';
import { calculatePagination } from '@utilities';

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
			const whereClause: any = { invitedUserId: userId };
			if (status) {
				whereClause.status = status;
			}

			// Filter past events if not included
			if (!includePast) {
				whereClause.event = {
					startDate: {
						gte: new Date(),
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
				orderBy: { createdAt: 'desc' },
				skip: pagination.skip,
				take: pagination.take,
			});

			return {
				success: true,
				invitations: invitations.map((invitation) => ({
					id: invitation.id,
					status: invitation.status as InvitationStatus,
					respondedAt: invitation.respondedAt?.toISOString() ?? null,
					createdAt: invitation.createdAt.toISOString(),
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
				error: 'Failed to get invitations',
			};
		}
	}

	async respondToInvitation(
		invitationId: string,
		response: InvitationStatus.ACCEPTED | InvitationStatus.DECLINED,
		userId: string,
	): Promise<RespondToInvitationResponse> {
		try {
			// Find the invitation and verify it belongs to the authenticated user
			logger.info(userId);
			const invitation = await prisma.invitation.findFirst({
				where: {
					id: invitationId,
					invitedUserId: userId,
				},
			});

			if (!invitation) {
				return {
					success: false,
					error:
						'Invitation not found or you are not authorized to respond to it',
				};
			}


			// Update the invitation
			const updatedInvitation = await prisma.invitation.update({
				where: {
					id: invitationId,
				},
				data: {
					status: response,
					respondedAt: new Date(),
				},
			});

			logger.info('Invitation response recorded', {
				invitationId,
				response,
				userId,
			});

			return {
				success: true,
				invitation: {
					id: updatedInvitation.id,
					status: updatedInvitation.status as InvitationStatus,
					respondedAt: updatedInvitation.respondedAt!.toISOString(),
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
				error: 'Failed to respond to invitation',
			};
		}
	}
}

export const invitationsService = new InvitationsService();
