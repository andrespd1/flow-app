import { Response, NextFunction } from 'express';
import { photoUploadService } from '@services/photoUploadService';
import logger from '@config/logger';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import type { PhotoUploadFiles } from '@app-types/upload';
import { VALIDATION_ERRORS, USER_ERRORS, PHOTO_ERRORS } from '@constants/messages';

export class PhotoPromptsController {
	static async uploadPhotos(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { promptId } = req.params;
			const userId = req.user?.userId;
			const { caption } = req.body;

			if (!promptId) {
				logger.warn('Photo upload request missing promptId', { userId });
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.PROMPT_ID_REQUIRED,
				});
				return;
			}

			if (!userId) {
				logger.warn('Photo upload request missing userId', { promptId });
				res.status(401).json({
					success: false,
					error: USER_ERRORS.AUTHENTICATION_REQUIRED,
				});
				return;
			}

			// Check if files were uploaded
			const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
			if (!files?.backImage?.[0]) {
				logger.warn('Photo upload request missing back camera image', { promptId, userId });
				res.status(400).json({
					success: false,
					error: PHOTO_ERRORS.BACK_IMAGE_REQUIRED,
				});
				return;
			}

			// Prepare files object
			const uploadFiles: PhotoUploadFiles = {
				backImage: files.backImage[0],
			};

			if (files?.frontImage?.[0]) {
				uploadFiles.frontImage = files.frontImage[0];
			}

			logger.info('Starting photo upload for prompt', {
				promptId,
				userId,
				hasBackImage: !!uploadFiles.backImage,
				hasFrontImage: !!uploadFiles.frontImage,
				caption: caption ? 'provided' : 'none',
			});

			const result = await photoUploadService.uploadPhotosForPrompt(
				promptId,
				userId,
				uploadFiles,
				caption,
			);

			if (result.success) {
				logger.info('Photos uploaded successfully', {
					promptId,
					userId,
					eventPhotoId: result.eventPhoto?.id,
					isDualCamera: result.eventPhoto?.isDualCamera,
				});
				res.status(200).json(result);
			} else {
				logger.error('Photo upload failed', {
					promptId,
					userId,
					error: result.error,
				});
				
				// Determine appropriate status code based on error
				let statusCode = 400;
				if (result.error?.includes('not found')) {
					statusCode = 404;
				} else if (result.error?.includes('authorized')) {
					statusCode = 403;
				}
				
				res.status(statusCode).json(result);
			}
		} catch (error: any) {
			logger.error('Unexpected error in photo upload controller', {
				userId: req.user?.userId,
				promptId: req.params.promptId,
				error: error.message,
				stack: error.stack,
			});
			next(error);
		}
	}
}
