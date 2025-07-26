import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { deleteFromCloudinary } from '@config/cloudinary';
import { EVENT_ERRORS, OPERATION_ERRORS, PHOTO_ERRORS } from '@constants/messages';
import type { GetEventPhotosResponse } from '@flow/shared/responses';

export class EventPhotosService {
	/**
	 * Delete photos by IDs with permission validation
	 * Uses hybrid approach: Cloudinary deletion first, then tries hard delete, falls back to soft delete
	 */
	async deletePhotos(
		photoIds: string[],
		requestingUserId: string,
	): Promise<{ success: boolean; error?: string; deletedCount?: number }> {
		try {
			if (photoIds.length === 0) {
				return {
					success: true,
					deletedCount: 0,
				};
			}

			logger.info('Starting hybrid photo deletion', { 
				photoIds: photoIds.length,
				requestingUserId,
			});

			// Step 1: Get photos with event details for permission validation
			const photos = await prisma.eventPhoto.findMany({
				where: { 
					id: { in: photoIds },
					isDeleted: false // Only consider non-deleted photos
				},
				include: {
					event: {
						select: {
							id: true,
							creatorId: true,
							title: true,
						},
					},
				},
			});

			if (photos.length === 0) {
				logger.warn('Photo deletion attempted but no active photos found', { 
					photoIds: photoIds.length,
					requestingUserId,
				});
				return {
					success: false,
					error: PHOTO_ERRORS.NOT_FOUND,
				};
			}

			// Step 2: Check permissions for each photo
			for (const photo of photos) {
				const isPhotoOwner = photo.userId === requestingUserId;
				const isEventCreator = photo.event.creatorId === requestingUserId;

				if (!isPhotoOwner && !isEventCreator) {
					logger.warn('Unauthorized photo deletion attempt', {
						photoId: photo.id,
						requestingUserId,
						photoOwnerId: photo.userId,
						eventCreatorId: photo.event.creatorId,
					});
					return {
						success: false,
						error: PHOTO_ERRORS.NOT_AUTHORIZED_TO_DELETE,
					};
				}
			}

			// Step 3: Delete from Cloudinary first (privacy priority)
			const allUrls = photos.flatMap(photo => [
				photo.frontImageUrl,
				photo.backImageUrl,
				photo.thumbnailUrl,
			]).filter(Boolean) as string[];

			if (allUrls.length > 0) {
				try {
					await Promise.all(
						allUrls.map(url => deleteFromCloudinary(url))
					);
					logger.info('Cloudinary assets deleted successfully', {
						requestingUserId,
						deletedUrls: allUrls.length,
						photoCount: photos.length,
					});
				} catch (cloudinaryError: any) {
					logger.error('Cloudinary deletion failed', {
						requestingUserId,
						error: cloudinaryError.message,
						urlCount: allUrls.length,
					});
					// If Cloudinary fails, abort the operation to maintain privacy
					return {
						success: false,
						error: PHOTO_ERRORS.CLOUDINARY_DELETE_FAILED,
					};
				}
			}

			// Step 4: Try hard delete from database first
			let hardDeleteCount = 0;
			let softDeleteCount = 0;

			try {
				const deleteResult = await prisma.eventPhoto.deleteMany({
					where: { 
						id: { in: photoIds },
						isDeleted: false
					},
				});
				hardDeleteCount = deleteResult.count;
				
				logger.info('Hard delete completed successfully', {
					requestingUserId,
					hardDeleteCount,
				});
			} catch (hardDeleteError: any) {
				logger.warn('Hard delete failed, attempting soft delete fallback', {
					requestingUserId,
					error: hardDeleteError.message,
				});

				// Step 5: Fallback to soft delete (very unlikely to fail)
				try {
					const softDeleteResult = await prisma.eventPhoto.updateMany({
						where: { 
							id: { in: photoIds },
							isDeleted: false
						},
						data: {
							isDeleted: true,
						},
					});
					softDeleteCount = softDeleteResult.count;
					
					logger.info('Soft delete fallback completed successfully', {
						requestingUserId,
						softDeleteCount,
					});
				} catch (softDeleteError: any) {
					logger.error('Both hard and soft delete failed', {
						requestingUserId,
						hardDeleteError: hardDeleteError.message,
						softDeleteError: softDeleteError.message,
					});
					
					return {
						success: false,
						error: PHOTO_ERRORS.DATABASE_DELETE_FAILED,
					};
				}
			}

			const totalDeletedCount = hardDeleteCount + softDeleteCount;

			logger.info('Hybrid photo deletion completed', {
				requestingUserId,
				requestedCount: photoIds.length,
				foundCount: photos.length,
				hardDeleteCount,
				softDeleteCount,
				totalDeletedCount,
				cloudinaryUrls: allUrls.length,
			});

			return {
				success: true,
				deletedCount: totalDeletedCount,
			};
		} catch (error: any) {
			logger.error('Error in hybrid photo deletion', {
				error: error.message,
				photoIds: photoIds.length,
				requestingUserId,
				stack: error.stack,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_DELETE,
			};
		}
	}

	/**
	 * Get all photos from an event with their prompts and user information
	 */
	async getEventPhotos(
		eventId: string,
		requestingUserId: string,
	): Promise<GetEventPhotosResponse> {
		try {
			logger.info('Getting event photos', { 
				eventId,
				requestingUserId,
			});

			// First, verify the event exists and user has access
			const event = await prisma.event.findUnique({
				where: { id: eventId },
				include: {
					invitations: {
						where: {
							invitedUserId: requestingUserId,
							status: 'ACCEPTED',
						},
						select: { id: true },
					},
				},
			});

			if (!event) {
				logger.warn('Event photos requested for non-existent event', { 
					eventId,
					requestingUserId,
				});
				return {
					success: false,
					error: EVENT_ERRORS.NOT_FOUND,
				};
			}

			// Check if user is event creator or accepted participant
			const isCreator = event.creatorId === requestingUserId;
			const isParticipant = event.invitations.length > 0;

			if (!isCreator && !isParticipant) {
				logger.warn('Unauthorized access to event photos', {
					eventId,
					requestingUserId,
					isCreator,
					isParticipant,
				});
				return {
					success: false,
					error: PHOTO_ERRORS.NOT_AUTHORIZED_TO_VIEW,
				};
			}

			// Get all active photos for the event with related data
			const eventPhotos = await prisma.eventPhoto.findMany({
				where: { 
					eventId,
					isDeleted: false, // Only get non-deleted photos
				},
				include: {
					prompt: {
						select: {
							id: true,
							perspective: true,
							promptText: true,
							scheduledAt: true,
							isDualCamera: true,
						},
					},
					user: {
						select: {
							id: true,
							name: true,
							profilePhotoUrl: true,
						},
					},
				},
				orderBy: [
					{ takenAt: 'desc' }, // Most recent first
					{ createdAtUtc: 'desc' },
				],
			});

			const formattedPhotos = eventPhotos.map(photo => ({
				id: photo.id,
				frontImageUrl: photo.frontImageUrl,
				backImageUrl: photo.backImageUrl,
				thumbnailUrl: photo.thumbnailUrl,
				caption: photo.caption,
				isDualCamera: photo.isDualCamera,
				takenAt: photo.takenAt.toISOString(),
				createdAt: photo.createdAtUtc.toISOString(),
				prompt: photo.prompt ? {
					id: photo.prompt.id,
					perspective: photo.prompt.perspective,
					promptText: photo.prompt.promptText,
					scheduledAt: photo.prompt.scheduledAt.toISOString(),
					isDualCamera: photo.prompt.isDualCamera,
				} : null,
				user: {
					id: photo.user.id,
					name: photo.user.name,
					profilePhotoUrl: photo.user.profilePhotoUrl,
				},
			}));

			logger.info('Event photos retrieved successfully', {
				eventId,
				requestingUserId,
				photoCount: formattedPhotos.length,
			});

			return {
				success: true,
				photos: formattedPhotos,
			};
		} catch (error: any) {
			logger.error('Error getting event photos', {
				error: error.message,
				eventId,
				requestingUserId,
				stack: error.stack,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET_EVENT_PHOTOS,
			};
		}
	}
}

export const eventPhotosService = new EventPhotosService();