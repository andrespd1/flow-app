import { Response, NextFunction } from 'express';
import { eventPhotosService } from '@services/eventPhotosService';
import logger from '@config/logger';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import { VALIDATION_ERRORS, USER_ERRORS } from '@constants/messages';

export class EventPhotosController {
	static async deletePhoto(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { photoId } = req.params;
			const userId = req.user?.userId;

			if (!photoId) {
				logger.warn('Photo deletion request missing photoId', { userId });
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.PHOTO_ID_REQUIRED,
				});
				return;
			}

			if (!userId) {
				logger.warn('Photo deletion request missing userId', { photoId });
				res.status(401).json({
					success: false,
					error: USER_ERRORS.AUTHENTICATION_REQUIRED,
				});
				return;
			}

			logger.info('Starting photo deletion request', {
				photoId,
				userId,
			});

			const result = await eventPhotosService.deletePhotos([photoId], userId);

			if (result.success) {
				logger.info('Photo deleted successfully', {
					photoId,
					userId,
					deletedCount: result.deletedCount,
				});
				res.status(200).json({
					success: true,
					message: 'Photo deleted successfully',
					deletedCount: result.deletedCount,
				});
			} else {
				logger.error('Photo deletion failed', {
					photoId,
					userId,
					error: result.error,
				});
				
				// Determine appropriate status code based on error
				let statusCode = 400;
				if (result.error?.includes('not found')) {
					statusCode = 404;
				} else if (result.error?.includes('not authorized')) {
					statusCode = 403;
				}
				
				res.status(statusCode).json({
					success: false,
					error: result.error,
				});
			}
		} catch (error: any) {
			logger.error('Unexpected error in photo deletion controller', {
				userId: req.user?.userId,
				photoId: req.params.photoId,
				error: error.message,
				stack: error.stack,
			});
			next(error);
		}
	}

	static async getEventPhotos(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { eventId } = req.params;
			const userId = req.user?.userId;

			if (!eventId) {
				logger.warn('Get event photos request missing eventId', { userId });
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.EVENT_ID_REQUIRED,
				});
				return;
			}

			if (!userId) {
				logger.warn('Get event photos request missing userId', { eventId });
				res.status(401).json({
					success: false,
					error: USER_ERRORS.AUTHENTICATION_REQUIRED,
				});
				return;
			}

			logger.info('Getting event photos request', {
				eventId,
				userId,
			});

			const result = await eventPhotosService.getEventPhotos(eventId, userId);

			if (result.success) {
				logger.info('Event photos retrieved successfully', {
					eventId,
					userId,
					photoCount: result.photos?.length ?? 0,
				});
				res.status(200).json(result);
			} else {
				logger.error('Failed to get event photos', {
					eventId,
					userId,
					error: result.error,
				});
				
				// Determine appropriate status code based on error
				let statusCode = 400;
				if (result.error?.includes('not found')) {
					statusCode = 404;
				} else if (result.error?.includes('not authorized')) {
					statusCode = 403;
				}
				
				res.status(statusCode).json(result);
			}
		} catch (error: any) {
			logger.error('Unexpected error in get event photos controller', {
				userId: req.user?.userId,
				eventId: req.params.eventId,
				error: error.message,
				stack: error.stack,
			});
			next(error);
		}
	}
}