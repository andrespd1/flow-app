import { prisma } from '@config/db-client';
import logger from '@config/logger';

/**
 * Cleanup expired blacklisted tokens from the database
 * This should be called periodically (e.g., via cron job) to prevent
 * the blacklisted_tokens table from growing indefinitely
 */
export async function cleanupExpiredBlacklistedTokens(): Promise<{
	deletedCount: number;
	success: boolean;
	error?: string;
}> {
	try {
		const now = new Date();
		
		logger.info('Starting cleanup of expired blacklisted tokens');

		// Delete expired blacklisted tokens
		const deleteResult = await prisma.blacklistedToken.deleteMany({
			where: {
				expiresAtUtc: {
					lt: now,
				},
			},
		});

		logger.info('Cleanup of expired blacklisted tokens completed', {
			deletedCount: deleteResult.count,
		});

		return {
			deletedCount: deleteResult.count,
			success: true,
		};
	} catch (error: any) {
		logger.error('Error during blacklisted token cleanup', {
			error: error.message,
		});

		return {
			deletedCount: 0,
			success: false,
			error: error.message,
		};
	}
}

/**
 * Get statistics about blacklisted tokens
 * Useful for monitoring and debugging
 */
export async function getBlacklistedTokenStats(): Promise<{
	total: number;
	expired: number;
	active: number;
	oldestExpiry: Date | null;
	success: boolean;
	error?: string;
}> {
	try {
		const now = new Date();

		const [total, expired, oldestToken] = await Promise.all([
			// Total count
			prisma.blacklistedToken.count(),
			
			// Expired count
			prisma.blacklistedToken.count({
				where: {
					expiresAtUtc: {
						lt: now,
					},
				},
			}),
			
			// Find oldest expiry date
			prisma.blacklistedToken.findFirst({
				orderBy: {
					expiresAtUtc: 'asc',
				},
				select: {
					expiresAtUtc: true,
				},
			}),
		]);

		const active = total - expired;

		return {
			total,
			expired,
			active,
			oldestExpiry: oldestToken?.expiresAtUtc || null,
			success: true,
		};
	} catch (error: any) {
		logger.error('Error getting blacklisted token stats', {
			error: error.message,
		});

		return {
			total: 0,
			expired: 0,
			active: 0,
			oldestExpiry: null,
			success: false,
			error: error.message,
		};
	}
}