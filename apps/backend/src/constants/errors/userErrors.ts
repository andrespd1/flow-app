/**
 * User-specific error messages
 */

export const USER_ERRORS = {
	NOT_FOUND: 'User not found',
	NAME_TOO_SHORT: 'Name must be at least 2 characters long',
	NAME_TOO_LONG: 'Name must be less than 50 characters',
	NAME_INVALID_CHARACTERS: 'Name can only contain letters and spaces',
	CANNOT_INVITE_SELF: 'Event owner cannot invite themselves',
	ALREADY_INVITED: 'User already invited',
	AUTHENTICATION_REQUIRED: 'User authentication required',
	ACCOUNT_DELETED: 'User account has been deleted',
	ACCOUNT_ALREADY_DELETED: 'User account is already deleted',
	INVALID_LANGUAGE_CODE: 'Invalid language code provided',
	INVALID_TIMEZONE: 'Invalid timezone provided',
	PHONE_ALREADY_EXISTS: 'Phone number is already associated with another account',
	INVALID_NAME: 'Invalid name'
} as const;