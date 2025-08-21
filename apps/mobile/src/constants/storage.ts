/**
 * Storage key constants for SecureStore and AsyncStorage
 */

export const JWT_TOKEN_KEY = 'flow_jwt_token' as const;

export const STORAGE_KEYS = {
	JWT_TOKEN: JWT_TOKEN_KEY,
} as const;