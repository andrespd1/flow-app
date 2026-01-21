import { prisma } from '@config/db-client';
import logger from '@config/logger';
import {
	uploadEventPhoto,
	deleteFromGCP,
	extractFilePathFromGCPUrl,
	extractBucketNameFromGCPUrl,
} from '@config/gcp-storage';
import { getUtcNow } from '@utilities';
import { OPERATION_ERRORS, PHOTO_ERRORS } from '@constants/messages';
import type { UploadPhotoResponse } from '@flow/shared/responses';
import type { PhotoUploadFiles, PhotoUploadResult } from '@app-types/upload';

export class PhotoUploadService {
	async uploadPhotosForPrompt(
		photoPromptId: string,
		userId: string,
		files: PhotoUploadFiles,
		caption?: string,
	): Promise<UploadPhotoResponse> {
		try {
			logger.info('Starting photo upload for prompt', {
				promptId: photoPromptId,
				userId,
				hasBackImage: !!files.backImage,
				hasFrontImage: !!files.frontImage,
			});

			// Step 1: Validate photoPromptInstance exists and user has access
			const photoPromptInstance = await prisma.photoPromptInstance.findUnique({
				where: { id: photoPromptId },
				include: {
					event: {
						select: {
							id: true,
							creatorId: true,
							invitations: {
								where: {
									invitedUserId: userId,
									status: 'ACCEPTED',
								},
								select: { id: true },
							},
						},
					},
				},
			});

			if (!photoPromptInstance) {
				logger.warn('Photo upload attempted for non-existent prompt', {
					promptId: photoPromptId,
					userId,
				});
				return {
					success: false,
					error: PHOTO_ERRORS.PROMPT_NOT_FOUND,
				};
			}

			if (photoPromptInstance.deletedAtUtc) {
				logger.warn('Photo upload attempted for deleted prompt', {
					promptId: photoPromptId,
					userId,
				});
				return {
					success: false,
					error: PHOTO_ERRORS.PROMPT_NOT_AVAILABLE,
				};
			}

			// Check if user owns the prompt OR is in sharedWith array
			const isOwner = photoPromptInstance.userId === userId;
			const isSharedWith = photoPromptInstance.sharedWith.includes(userId);

			if (!isOwner && !isSharedWith) {
				logger.warn("User attempted to upload photo for prompt they don't have access to", {
					promptId: photoPromptId,
					userId,
					actualUserId: photoPromptInstance.userId,
					sharedWith: photoPromptInstance.sharedWith,
				});
				return {
					success: false,
					error: PHOTO_ERRORS.NOT_AUTHORIZED_TO_UPLOAD,
				};
			}

			// Verify user has access to the event (creator or accepted invitation)
			const hasEventAccess =
				photoPromptInstance.event.creatorId === userId || photoPromptInstance.event.invitations.length > 0;
			if (!hasEventAccess) {
				logger.warn('User attempted to upload photo without event access', {
					promptId: photoPromptId,
					userId,
					eventId: photoPromptInstance.event.id,
				});
				return {
					success: false,
					error: PHOTO_ERRORS.NOT_AUTHORIZED_FOR_EVENT,
				};
			}
			// Step 2: Check if photo already exists for this prompt instance
			const existingPhoto = await prisma.eventPhoto.findFirst({
				where: { photoPromptInstanceId: photoPromptId, userId },
			});

			// Step 3: Upload images to GCS
			const uploadResult = await this.uploadImagesToGCS(
				files,
				photoPromptInstance.event.id,
				photoPromptId,
				userId,
			);

			// Step 4: Create or update EventPhoto record
			const eventPhotoData = {
				eventId: photoPromptInstance.event.id,
				userId,
				photoPromptInstanceId: photoPromptId,
				backImageUrl: uploadResult.backImageUrl,
				frontImageUrl: uploadResult.frontImageUrl,
				backThumbnailUrl: uploadResult.thumbnailUrl || uploadResult.backImageUrl,
				isDualCamera: !!uploadResult.frontImageUrl,
				takenAtUtc: getUtcNow(),
				timezone: photoPromptInstance.timezone,
			};

			let eventPhoto;
			if (existingPhoto) {
				// Update existing photo
				logger.info('Updating existing event photo', {
					existingPhotoId: existingPhoto.id,
					promptId: photoPromptId,
				});

				// Delete old images from GCS if they exist
				if (existingPhoto.backImageUrl) {
					await this.deleteImageSafely(existingPhoto.backImageUrl);
				}
				if (existingPhoto.backThumbnailUrl) {
					await this.deleteImageSafely(existingPhoto.backThumbnailUrl);
				}
				if (existingPhoto.frontImageUrl) {
					await this.deleteImageSafely(existingPhoto.frontImageUrl);
				}
				if (existingPhoto.frontThumbnailUrl) {
					await this.deleteImageSafely(existingPhoto.frontThumbnailUrl);
				}

				eventPhoto = await prisma.eventPhoto.update({
					where: { id: existingPhoto.id },
					data: eventPhotoData,
				});
			} else {
				// Create new photo
				logger.info('Creating new event photo', { promptId: photoPromptId });
				eventPhoto = await prisma.eventPhoto.create({
					data: eventPhotoData,
				});
			}

			logger.info('Photo upload completed successfully', {
				promptId: photoPromptId,
				userId,
				eventPhotoId: eventPhoto.id,
				isDualCamera: eventPhoto.isDualCamera,
			});

			return {
				success: true,
				eventPhoto: {
					id: eventPhoto.id,
					backImageUrl: eventPhoto.backImageUrl,
					frontImageUrl: eventPhoto.frontImageUrl ?? null,
					backThumbnailUrl: eventPhoto.backThumbnailUrl,
					frontThumbnailUrl: eventPhoto.frontThumbnailUrl ?? null,
					isDualCamera: eventPhoto.isDualCamera,
					takenAtUtc: eventPhoto.takenAtUtc.toISOString(),
					timezone: eventPhoto.timezone,
					createdAtUtc: eventPhoto.createdAtUtc.toISOString(),
				},
			};
		} catch (error: any) {
			logger.error('Error uploading photos for prompt', {
				error: error.message,
				promptId: photoPromptId,
				userId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_CREATE,
			};
		}
	}

	private async uploadImagesToGCS(
		files: PhotoUploadFiles,
		eventId: string,
		promptId: string,
		userId: string,
	): Promise<PhotoUploadResult> {
		try {
			// Upload back image (required)
			const backImagePromise = uploadEventPhoto(
				files.backImage.buffer,
				eventId,
				promptId,
				userId,
				'back_camera',
			);

			// Upload front image if provided
			const frontImagePromise = files.frontImage
				? uploadEventPhoto(files.frontImage.buffer, eventId, promptId, userId, 'front_camera')
				: null;

			// Wait for all uploads to complete
			const uploadPromises = frontImagePromise
				? [backImagePromise, frontImagePromise]
				: [backImagePromise];

			const results = await Promise.all(uploadPromises);
			const backImageResult = results[0];
			const frontImageResult = frontImagePromise ? results[1] : null;

			const uploadResult: PhotoUploadResult = {
				backImageUrl: backImageResult.imageUrl,
				thumbnailUrl: backImageResult.thumbnailUrl,
				backImageFileName: backImageResult.fileName,
			};

			if (frontImageResult) {
				uploadResult.frontImageUrl = frontImageResult.imageUrl;
				uploadResult.frontImageFileName = frontImageResult.fileName;
			}

			logger.info('All images uploaded to GCS successfully', {
				backImageUrl: uploadResult.backImageUrl,
				frontImageUrl: uploadResult.frontImageUrl,
				thumbnailUrl: uploadResult.thumbnailUrl,
			});

			return uploadResult;
		} catch (error: any) {
			logger.error('Failed to upload images to GCS', {
				error: error.message,
				eventId,
				promptId,
				userId,
			});
			throw new Error('Failed to upload images to cloud storage');
		}
	}

	private async deleteImageSafely(imageUrl: string): Promise<void> {
		try {
			const filePath = extractFilePathFromGCPUrl(imageUrl);
			const bucketName = extractBucketNameFromGCPUrl(imageUrl);

			if (!filePath || !bucketName) {
				logger.warn('Failed to extract file path or bucket from GCS URL', {
					imageUrl,
				});
				return;
			}

			await deleteFromGCP(filePath, bucketName);
		} catch (error: any) {
			logger.warn('Failed to delete old image from GCS', {
				imageUrl,
				error: error.message,
			});
		}
	}
}

export const photoUploadService = new PhotoUploadService();
