/**
 * Push notification error messages
 */

export const NOTIFICATION_ERRORS = {
	NO_ACTIVE_TOKENS: 'No active push tokens',
	NO_VALID_EXPO_TOKENS: 'No valid Expo push tokens',
	FAILED_TO_FETCH: 'Failed to fetch notifications',
	FAILED_TO_UPDATE: 'Failed to update notifications',
	FAILED_TO_CREATE: 'Failed to create notification settings',
	NO_UNREAD_NOTIFICATIONS_FOUND: 'No unread notifications found with the provided IDs',
	INVALID_PUSH_TOKEN: 'Invalid push token format',
	PUSH_TOKEN_REQUIRED: 'Push token is required',
	PLATFORM_REQUIRED: 'Platform is required',
	INVALID_PLATFORM: 'Invalid platform. Must be IOS or ANDROID',
	FAILED_TO_REGISTER_TOKEN: 'Failed to register push token',
} as const;