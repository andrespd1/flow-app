import { PrismaClient } from '@prisma/client';
import logger from './logger';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
	globalForPrisma.prisma ?? new PrismaClient({ errorFormat: 'pretty' });

if (process.env.CURRENT_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function connectDbWithRetry(maxRetries = 5, delayMs = 2000) {
	for (let attempt = 1; attempt <= maxRetries; attempt++) {
		try {
			await prisma.$connect();
			logger.info('Connected to the database');
			return;
		} catch (error) {
			logger.error(`Attempt ${attempt} failed. Retrying in ${delayMs}ms...`);
			if (attempt === maxRetries) {
				logger.error(
					`Failed to connect to the database after ${maxRetries} attempts.`,
				);
			}
			await new Promise((resolve) => setTimeout(resolve, delayMs));
		}
	}
}
