/**
 * Invitation-specific error messages
 */

export const INVITATION_ERRORS = {
	NOT_FOUND: 'Invitation not found or you are not authorized to respond to it',
	EVENT_NO_LONGER_AVAILABLE: 'Cannot respond to invitation for past, cancelled, or deleted events',
} as const;