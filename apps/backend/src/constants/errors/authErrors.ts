/**
 * Authentication-specific error messages
 */

export const AUTH_ERRORS = {
	USER_NOT_AUTHENTICATED: 'User not authenticated',
	USER_NOT_FOUND: 'User not found',
	TOKEN_REQUIRED: 'Access token required',
	TOKEN_INVALID: 'Invalid or expired token',
	AUTHENTICATION_FAILED: 'Authentication failed',
	PHONE_NUMBER_REQUIRED: 'Phone number is required',
	PHONE_AND_CODE_REQUIRED: 'Phone number and code are required',
	INVALID_PHONE_FORMAT: 'Invalid phone number format',
	INVALID_VERIFICATION_CODE: 'Invalid verification code',
	PROFILE_ALREADY_COMPLETED: 'Profile already completed',
	ACCOUNT_ALREADY_DELETED: 'Account is already deleted',
	ACCOUNT_DELETED: 'Account has been deleted',
	INVALID_CHANNEL: 'Invalid channel. Must be sms, call, or whatsapp',
	TOKEN_REVOKED: 'Token has been revoked',
} as const;