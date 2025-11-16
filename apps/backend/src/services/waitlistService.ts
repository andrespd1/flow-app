import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { validateEmail } from '@utilities';
import type { SimpleResponse } from '@flow/shared/responses';
import { SUCCESS_MESSAGES, OPERATION_ERRORS } from '@constants/messages';
import { Prisma } from '@prisma/client';

export class WaitlistService {
	async joinWaitlist(email: string, source?: string): Promise<SimpleResponse> {
		try {
			// Validate email format
			const validation = validateEmail(email);
			if (!validation.isValid) {
				return {
					success: false,
					error: validation.error!,
				};
			}

			const normalizedEmail = validation.value!;

			logger.info('Adding email to waitlist', {
				email: normalizedEmail,
				source: source || 'unknown',
			});

			// Create waitlist entry
			await prisma.waitlist.create({
				data: {
					email: normalizedEmail,
					source: source || null,
				},
			});

			logger.info('Email successfully added to waitlist', {
				email: normalizedEmail,
			});

			return {
				success: true,
				message: SUCCESS_MESSAGES.WAITLIST_JOINED,
			};
		} catch (error: any) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === 'P2002') {
					// Email already exists - treat as success (idempotent behavior)
					logger.info('Email already on waitlist', {
						email: email.trim().toLowerCase(),
					});
					return {
						success: true,
						message: SUCCESS_MESSAGES.WAITLIST_JOINED,
					};
				}
			}

			logger.error('Error in joinWaitlist service', {
				error: error.message,
				email: email.trim().toLowerCase(),
			});

			return {
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			};
		}
	}
}

export const waitlistService = new WaitlistService();
