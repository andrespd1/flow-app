import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { InvitationStatus } from '@flow/shared';
import type { RespondToInvitationResponse } from '@flow/shared';

export class InvitationsService {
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
