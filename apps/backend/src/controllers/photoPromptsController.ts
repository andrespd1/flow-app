import { Request, Response, NextFunction } from 'express';
import { photoPromptsService } from '@services/photoPromptsService';
import logger from '@config/logger';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import type { GeneratePromptsRequest } from '@flow/shared';

export class PhotoPromptsController {
	static async generatePrompts(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			logger.info('Photo prompts generation request received', {
				userId: req.user?.userId,
				requestBody: req.body,
			});

			const { eventId }: GeneratePromptsRequest = req.body;

			if (!eventId) {
				logger.warn('Photo prompts request missing eventId', { userId: req.user?.userId });
				res.status(400).json({
					success: false,
					error: 'Event ID is required',
				});
				return;
			}

			logger.info('Calling photo prompts service', {
				userId: req.user?.userId,
				eventId,
			});

			const result = await photoPromptsService.generatePhotoPrompts({
				eventId,
			});

			if (result.success) {
				logger.info('Photo prompts generated successfully', {
					userId: req.user?.userId,
					eventId,
					perspectivesCount: result.perspectives?.length,
				});
				res.status(200).json(result);
			} else {
				logger.error('Photo prompts generation failed', {
					userId: req.user?.userId,
					eventId,
					error: result.error,
				});
				res.status(400).json(result);
			}
		} catch (error: any) {
			logger.error('Unexpected error in photo prompts controller', {
				userId: req.user?.userId,
				error: error.message,
				stack: error.stack,
			});
			next(error);
		}
	}
}