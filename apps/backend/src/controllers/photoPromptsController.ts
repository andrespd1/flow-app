import { Response, NextFunction } from 'express';
import { photoPromptsService } from '@services/photoPromptsService';
import logger from '@config/logger';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';

export class PhotoPromptsController {
	static async generatePrompts(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			logger.info('Photo prompts generation request received', {
				userId: req.user?.userId,
				eventId: req.params.eventId,
			});

			const { eventId } = req.params;

			if (!eventId) {
				logger.warn('Photo prompts request missing eventId', {
					userId: req.user?.userId,
				});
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

			const result = await photoPromptsService.generatePhotoPrompts(eventId);

			if (result.success) {
				logger.info('Photo prompts generated successfully', {
					userId: req.user?.userId,
					eventId,
					perspectivesCount: result.perspectives?.length,
				});
				const response =
					await photoPromptsService.distributePromptsToParticipants(
						result?.perspectives ?? [],
						eventId,
					);
				if (response.success) {
					logger.info('Photo prompts distributed successfully', {
						userId: req.user?.userId,
						eventId,
						createdPromptsCount: response.createdPromptsCount,
						createdNotificationsCount: response.createdNotificationsCount,
					});
					res.status(200).json(response);
				} else {
					logger.error('Photo prompts distribution failed', {
						userId: req.user?.userId,
						eventId,
						error: response.error,
					});
					res.status(400).json(response);
				}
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

	static async getEventPhotoPrompts(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { eventId } = req.params;
			const userId = req.user?.userId;

			if (!eventId) {
				logger.warn('Get photo prompts request missing eventId', {
					userId,
				});
				res.status(400).json({
					success: false,
					error: 'Event ID is required',
				});
				return;
			}

			if (!userId) {
				logger.warn('Get photo prompts request missing userId', {
					eventId,
				});
				res.status(401).json({
					success: false,
					error: 'User authentication required',
				});
				return;
			}

			logger.info('Getting photo prompts for event', {
				userId,
				eventId,
			});

			const result = await photoPromptsService.getEventPhotoPromptsForUser(eventId, userId);

			if (result.success) {
				logger.info('Photo prompts retrieved successfully', {
					userId,
					eventId,
					promptsCount: result.photoPrompts?.length,
				});
				res.status(200).json(result);
			} else {
				logger.error('Failed to get photo prompts', {
					userId,
					eventId,
					error: result.error,
				});
				res.status(400).json(result);
			}
		} catch (error: any) {
			logger.error('Unexpected error in get photo prompts controller', {
				userId: req.user?.userId,
				eventId: req.params.eventId,
				error: error.message,
				stack: error.stack,
			});
			next(error);
		}
	}
}
