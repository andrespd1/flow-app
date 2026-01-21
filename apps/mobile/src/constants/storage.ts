/**
 * Storage key constants for SecureStore and AsyncStorage
 */

export const JWT_TOKEN_KEY = 'flow_jwt_token' as const;
export const OPTIMISTIC_MISSIONS_KEY = 'flow_optimistic_missions' as const;
export const USER_LANGUAGE_KEY = 'flow_user_language' as const;
export const SCHEDULED_PROMPT_NOTIFICATIONS_KEY = 'flow_scheduled_prompt_notifications' as const;

export const STORAGE_KEYS = {
	JWT_TOKEN: JWT_TOKEN_KEY,
	OPTIMISTIC_MISSIONS: OPTIMISTIC_MISSIONS_KEY,
	USER_LANGUAGE: USER_LANGUAGE_KEY,
	SCHEDULED_PROMPT_NOTIFICATIONS: SCHEDULED_PROMPT_NOTIFICATIONS_KEY,
} as const;
