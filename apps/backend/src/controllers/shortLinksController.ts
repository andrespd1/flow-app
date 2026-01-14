import { Request, Response, NextFunction } from 'express';
import { shortLinksService } from '@services/shortLinksService';
import logger from '@config/logger';
import { SHORT_LINK_ERRORS } from '@constants/messages';

export class ShortLinksController {
	/**
	 * Redirect to the destination URL for a given slug
	 */
	static async redirect(
		req: Request<{ slug: string }>,
		res: Response,
		next: NextFunction
	): Promise<void> {
		try {
			const { slug } = req.params;

			logger.debug('Redirect request received', { slug });

			if (!slug) {
				logger.debug('Redirect failed: missing slug');
				res.status(400).json({
					success: false,
					error: SHORT_LINK_ERRORS.NOT_FOUND,
				});
				return;
			}

			const result = await shortLinksService.redirectAndTrack(slug, req);

			if (result.success && result.destinationUrl) {
				// Perform redirect
				res.redirect(302, result.destinationUrl);
			} else {
				// Redirect to fallback URL if configured
				const fallbackUrl = process.env.FALLBACK_REDIRECT_URL;

				if (fallbackUrl) {
					logger.info('Redirecting to fallback URL', { slug, fallbackUrl });
					res.redirect(302, fallbackUrl);
				} else {
					// No fallback configured, return 404
					logger.warn('No fallback URL configured', { slug });
					res.status(404).json({
						success: false,
						error: SHORT_LINK_ERRORS.NOT_FOUND,
					});
				}
			}
		} catch (error) {
			next(error);
		}
	}

	/**
	 * Get analytics for a short link
	 */
	static async getAnalytics(
		req: Request<{ slug: string }>,
		res: Response,
		next: NextFunction
	): Promise<void> {
		try {
			const { slug } = req.params;

			logger.debug('Analytics request received', { slug });

			if (!slug) {
				logger.debug('Analytics failed: missing slug');
				res.status(400).json({
					success: false,
					error: SHORT_LINK_ERRORS.NOT_FOUND,
				});
				return;
			}

			const result = await shortLinksService.getAnalytics(slug);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(404).json(result);
			}
		} catch (error) {
			next(error);
		}
	}
}
