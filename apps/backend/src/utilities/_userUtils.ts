import crypto from 'node:crypto';

/**
 * Generates a default username for users who haven't completed their profile
 * Format: user_{random16charhex}
 * @returns A unique default username string
 */
export const generateDefaultUsername = (): string => {
	return `user_${crypto.randomBytes(8).toString('hex')}`;
};
