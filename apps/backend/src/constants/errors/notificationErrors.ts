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
} as const;