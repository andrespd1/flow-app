import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { uploadEventPhoto, deleteFromCloudinary } from '@config/cloudinary';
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

			// Step 1: Validate photoPrompt exists and user has access
			const photoPrompt = await prisma.photoPrompt.findUnique({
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

			if (!photoPrompt) {
				logger.warn('Photo upload attempted for non-existent prompt', {
					promptId: photoPromptId,
					userId,
				});
				return {
					success: false,
					error: PHOTO_ERRORS.PROMPT_NOT_FOUND,
				};
			}

			if (photoPrompt.deletedAtUtc) {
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
			const isOwner = photoPrompt.userId === userId;
			const isSharedWith = photoPrompt.sharedWith.includes(userId);

			if (!isOwner && !isSharedWith) {
				logger.warn("User attempted to upload photo for prompt they don't have access to", {
					promptId: photoPromptId,
					userId,
					actualUserId: photoPrompt.userId,
					sharedWith: photoPrompt.sharedWith,
				});
				return {
					success: false,
					error: PHOTO_ERRORS.NOT_AUTHORIZED_TO_UPLOAD,
				};
			}

			// Verify user has access to the event (creator or accepted invitation)
			const hasEventAccess =
				photoPrompt.event.creatorId === userId || photoPrompt.event.invitations.length > 0;
			if (!hasEventAccess) {
				logger.warn('User attempted to upload photo without event access', {
					promptId: photoPromptId,
					userId,
					eventId: photoPrompt.event.id,
				});
				return {
					success: false,
					error: PHOTO_ERRORS.NOT_AUTHORIZED_FOR_EVENT,
				};
			}

			// Step 2: Check if photo already exists for this prompt
			const existingPhoto = await prisma.eventPhoto.findFirst({
				where: { photoPromptId: photoPromptId },
			});

			// Step 3: Upload images to Cloudinary
			const uploadResult = await this.uploadImagesToCloudinary(files, photoPrompt.event.id, userId);

			// Step 4: Create or update EventPhoto record
			const eventPhotoData = {
				eventId: photoPrompt.event.id,
				userId,
				photoPromptId: photoPromptId,
				backImageUrl: uploadResult.backImageUrl,
				frontImageUrl: uploadResult.frontImageUrl,
				backThumbnailUrl: uploadResult.thumbnailUrl || uploadResult.backImageUrl,
				isDualCamera: !!uploadResult.frontImageUrl,
				takenAtUtc: getUtcNow(),
				timezone: photoPrompt.timezone,
			};

			let eventPhoto;
			if (existingPhoto) {
				// Update existing photo
				logger.info('Updating existing event photo', {
					existingPhotoId: existingPhoto.id,
					promptId: photoPromptId,
				});

				// Delete old images from Cloudinary if they exist
				if (existingPhoto.backImageUrl) {
					await this.deleteImageSafely(existingPhoto.backImageUrl);
				}
				if (existingPhoto.frontImageUrl) {
					await this.deleteImageSafely(existingPhoto.frontImageUrl);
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

	private async uploadImagesToCloudinary(
		files: PhotoUploadFiles,
		eventId: string,
		userId: string,
	): Promise<PhotoUploadResult> {
		const uploadPromises: Promise<any>[] = [];

		// Upload back image (required)
		const backImagePromise = uploadEventPhoto(files.backImage.buffer, eventId, userId, 'back_camera');
		uploadPromises.push(backImagePromise);

		// Upload front image if provided
		let frontImagePromise: Promise<any> | null = null;
		if (files.frontImage) {
			frontImagePromise = uploadEventPhoto(files.frontImage.buffer, eventId, userId, 'front_camera');
			uploadPromises.push(frontImagePromise);
		}

		try {
			// Wait for all uploads to complete
			const results = await Promise.all(uploadPromises);
			const backImageResult = results[0];
			const frontImageResult = files.frontImage ? results[1] : null;

			// Extract thumbnail URL from eager transformations
			const thumbnailUrl =
				backImageResult.eager && backImageResult.eager.length > 0
					? backImageResult.eager[0].secure_url
					: null;

			const uploadResult: PhotoUploadResult = {
				backImageUrl: backImageResult.secure_url,
				backImagePublicId: backImageResult.public_id,
				thumbnailUrl,
			};

			if (frontImageResult) {
				uploadResult.frontImageUrl = frontImageResult.secure_url;
				uploadResult.frontImagePublicId = frontImageResult.public_id;
			}

			logger.info('All images uploaded to Cloudinary successfully', {
				backImageUrl: uploadResult.backImageUrl,
				frontImageUrl: uploadResult.frontImageUrl,
				thumbnailUrl: uploadResult.thumbnailUrl,
			});

			return uploadResult;
		} catch (error: any) {
			logger.error('Failed to upload images to Cloudinary', {
				error: error.message,
				eventId,
				userId,
			});
			throw new Error('Failed to upload images to cloud storage');
		}
	}

	private async deleteImageSafely(imageUrl: string): Promise<void> {
		try {
			// Extract public_id from Cloudinary URL
			const urlParts = imageUrl.split('/');
			const filename = urlParts[urlParts.length - 1];
			const publicId = filename.split('.')[0]; // Remove file extension

			// Reconstruct full public_id with folder path
			const folderPath = urlParts.slice(-4, -1).join('/'); // events/eventId/photos/userId
			const fullPublicId = `${folderPath}/${publicId}`;

			await deleteFromCloudinary(fullPublicId);
		} catch (error: any) {
			// Log error but don't fail the upload process
			logger.warn('Failed to delete old image from Cloudinary', {
				imageUrl,
				error: error.message,
			});
		}
	}
}

export const photoUploadService = new PhotoUploadService();
