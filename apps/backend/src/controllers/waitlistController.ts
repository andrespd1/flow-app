import { Request, Response, NextFunction } from 'express';
import { waitlistService } from '@services/waitlistService';
import logger from '@config/logger';
import type { JoinWaitlistRequestBody } from '@flow/shared/requests';
import { WAITLIST_ERRORS } from '@constants/messages';

export class WaitlistController {
	static async joinWaitlist(
		req: Request<{}, {}, JoinWaitlistRequestBody>,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { email, source } = req.body;
			logger.debug('Join waitlist request received', {
				email: email?.toLowerCase(),
				source,
			});

			if (!email) {
				logger.debug('Join waitlist failed: missing email');
				res.status(400).json({
					success: false,
					error: WAITLIST_ERRORS.EMAIL_REQUIRED,
				});
				return;
			}

			const result = await waitlistService.joinWaitlist(email, source);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}
}
