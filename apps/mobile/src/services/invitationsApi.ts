import { ResendInvitationResponse, RevokeInvitationResponse } from '@flow/shared';
import { apiService } from './api';

/**
 * Resend an invitation to a guest
 * @param invitationId - The invitation ID to resend
 * @returns Promise with the API response
 */
export const resendInvitation = async (invitationId: string): Promise<ResendInvitationResponse> => {
	return apiService.post<ResendInvitationResponse>(
		`/invitations/${invitationId}/resend`,
		{},
		{ requireAuth: true },
	);
};

/**
 * Revoke an invitation for a guest
 * @param invitationId - The invitation ID to revoke
 * @returns Promise with the API response
 */
export const revokeInvitation = async (invitationId: string): Promise<RevokeInvitationResponse> => {
	return apiService.delete<RevokeInvitationResponse>(`/invitations/${invitationId}/revoke`, {
		requireAuth: true,
	});
};
