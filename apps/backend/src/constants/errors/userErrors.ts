/**
 * User-specific error messages
 */

export const USER_ERRORS = {
	NOT_FOUND: 'User not found',
	NAME_TOO_SHORT: 'Name must be at least 2 characters long',
	NAME_TOO_LONG: 'Name must be less than 50 characters',
	NAME_INVALID_CHARACTERS: 'Name can only contain letters and spaces',
	USERNAME_REQUIRED: 'Username is required',
	USERNAME_TOO_SHORT: 'Username must be at least 3 characters long',
	USERNAME_TOO_LONG: 'Username must be less than 30 characters',
	USERNAME_INVALID_CHARACTERS: 'Username can only contain letters, numbers, underscores, and periods',
	USERNAME_TAKEN: 'This username is already taken',
	USERNAME_INVALID_FORMAT: 'Username must start with a letter or number',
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