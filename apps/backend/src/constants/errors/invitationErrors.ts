/**
 * Invitation-specific error messages
 */

export const INVITATION_ERRORS = {
	NOT_FOUND: 'Invitation not found or you are not authorized to respond to it',
	EVENT_NO_LONGER_AVAILABLE: 'Cannot respond to invitation for past, cancelled, or deleted events',
	EVENT_NOT_FOUND: 'Event not found',
	ONLY_CREATOR_CAN_INVITE: 'Only the event creator can send invitations',
	CANNOT_INVITE_TO_DELETED: 'Cannot send invitations to deleted events',
	CANNOT_INVITE_TO_DRAFT: 'Cannot send invitations to draft events',
	CANNOT_INVITE_TO_CANCELLED: 'Cannot send invitations to cancelled events',
	CANNOT_INVITE_TO_COMPLETED: 'Cannot send invitations to completed events',
	CANNOT_INVITE_TO_ACTIVE: 'Cannot send invitations to active events',
	CANNOT_INVITE_TO_PAST: 'Cannot send invitations to past events',
	TOO_MANY_INVITATIONS: 'Too many invitations in a single request (maximum 100)',
	EMPTY_INVITATION_LIST: 'At least one user ID or phone number is required',
} as const;