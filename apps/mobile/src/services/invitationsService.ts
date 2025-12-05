import { SendInvitationsRequest } from '@flow/shared/requests';
import {
	SendInvitationsResponse,
	ResendInvitationResponse,
	RevokeInvitationResponse,
	RespondToInvitationResponse,
} from '@flow/shared/responses';
import { apiService } from './api';

class InvitationsService {
	async sendInvitations(
		eventId: string,
		userIds: string[],
		phoneNumbers: string[],
	): Promise<SendInvitationsResponse> {
		const requestBody: SendInvitationsRequest = {
			eventId,
			...(userIds.length > 0 && { userIds }),
			...(phoneNumbers.length > 0 && { phoneNumbers }),
		};

		return apiService.post<SendInvitationsResponse>('/invitations/send', requestBody, {
			requireAuth: true,
		});
	}

	async resendInvitation(invitationId: string): Promise<ResendInvitationResponse> {
		return apiService.post<ResendInvitationResponse>(
			`/invitations/${invitationId}/resend`,
			{},
			{ requireAuth: true },
		);
	}

	async revokeInvitation(invitationId: string): Promise<RevokeInvitationResponse> {
		return apiService.delete<RevokeInvitationResponse>(`/invitations/${invitationId}/revoke`, {
			requireAuth: true,
		});
	}

	async respondToInvitation(
		invitationId: string,
		response: 'accept' | 'decline',
	): Promise<RespondToInvitationResponse> {
		return apiService.put<RespondToInvitationResponse>(
			`/invitations/${invitationId}/${response}`,
			{},
			{ requireAuth: true },
		);
	}
}

export const invitationsService = new InvitationsService();
