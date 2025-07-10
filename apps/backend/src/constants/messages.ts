/**
 * Centralized error and success messages
 * This prevents duplicate strings and ensures consistency across the API
 */

// Authentication errors
export const AUTH_ERRORS = {
	USER_NOT_AUTHENTICATED: 'User not authenticated',
	PHONE_NUMBER_REQUIRED: 'Phone number is required',
	PHONE_AND_CODE_REQUIRED: 'Phone number and code are required',
	INVALID_PHONE_FORMAT: 'Invalid phone number format',
	INVALID_VERIFICATION_CODE: 'Invalid verification code',
	PROFILE_ALREADY_COMPLETED: 'Profile already completed',
	ACCOUNT_ALREADY_DELETED: 'Account is already deleted',
} as const;

// Validation errors
export const VALIDATION_ERRORS = {
	REQUIRED_FIELD_MISSING: 'Required field is missing',
	INVALID_DATE_FORMAT: 'Invalid date format',
	INVALID_URL_FORMAT: 'Invalid URL format',
	INVALID_LANGUAGE_CODE: 'Invalid language code',
	ARRAY_REQUIRED: 'Must be an array',
	AT_LEAST_ONE_FIELD_REQUIRED: 'Please provide at least one field to update',
} as const;

// Event-specific errors
export const EVENT_ERRORS = {
	NOT_FOUND: 'Event not found',
	NOT_AUTHORIZED: 'Not authorized to access this event',
	TITLE_REQUIRED: 'Event title is required',
	TITLE_TOO_LONG: 'Event title must be less than 100 characters',
	START_DATE_FUTURE: 'Event start date must be in the future',
	END_DATE_AFTER_START: 'Event end date must be after start date',
	CANNOT_UPDATE_CANCELLED: 'Cannot update cancelled or completed events',
	CANNOT_DELETE_ONGOING: 'Cannot delete ongoing event',
	ONLY_CREATOR_CAN_INVITE: 'Only the event creator can send invitations',
	CANNOT_SET_CANCELLED: 'Cannot set status to cancelled. Use delete endpoint to cancel events',
	CANNOT_REVERT_TO_DRAFT: 'Cannot change published event back to draft status',
	USE_REJECT_INVITATION: 'Use reject invitation to decline upcoming events',
	CANNOT_REMOVE_EVENT: 'Cannot remove this event',
	INVALID_STATUS_FOR_DELETION: 'Invalid event status for deletion',
	CANNOT_INVITE_TO_DRAFT: 'Cannot send invitations to draft events. Publish the event first',
	CANNOT_INVITE_TO_CANCELLED: 'Cannot send invitations to cancelled events',
	CANNOT_INVITE_TO_COMPLETED: 'Cannot send invitations to completed events',
	CANNOT_INVITE_TO_ACTIVE: 'Cannot send invitations to ongoing events',
	CANNOT_INVITE_TO_PAST: 'Cannot send invitations to past events',
	CANNOT_INVITE_TO_DELETED: 'Cannot send invitations to deleted events',
	TOO_MANY_INVITATIONS: 'Cannot send more than 100 invitations per event',
	EMPTY_INVITATION_LIST: 'Please provide at least one user ID or phone number to invite',
} as const;

// User-specific errors
export const USER_ERRORS = {
	NOT_FOUND: 'User not found',
	NAME_TOO_SHORT: 'Name must be at least 2 characters long',
	NAME_TOO_LONG: 'Name must be less than 50 characters',
	NAME_INVALID_CHARACTERS: 'Name can only contain letters and spaces',
	CANNOT_INVITE_SELF: 'Cannot invite yourself',
	ALREADY_INVITED: 'User already invited',
} as const;

// Invitation-specific errors
export const INVITATION_ERRORS = {
	NOT_FOUND: 'Invitation not found or you are not authorized to respond to it',
	EVENT_NO_LONGER_AVAILABLE: 'Cannot respond to invitation for past, cancelled, or deleted events',
} as const;

// Generic operation errors
export const OPERATION_ERRORS = {
	FAILED_TO_CREATE: 'Failed to create',
	FAILED_TO_UPDATE: 'Failed to update',
	FAILED_TO_DELETE: 'Failed to delete',
	FAILED_TO_SEND: 'Failed to send',
	FAILED_TO_GET: 'Failed to retrieve',
	INTERNAL_ERROR: 'An internal error occurred',
} as const;

// Success messages (use sparingly - prefer no message for successful operations)
export const SUCCESS_MESSAGES = {
	OTP_SENT: 'Verification code sent successfully',
	PROFILE_UPDATED: 'Profile updated successfully',
	ACCOUNT_DELETED: 'Account deleted successfully',
} as const;