import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { deleteFromCloudinary } from '@config/cloudinary';
import { EVENT_ERRORS, OPERATION_ERRORS, PHOTO_ERRORS } from '@constants/messages';
import type { GetEventPhotosResponse } from '@flow/shared/responses';

export class EventPhotosService {
	/**
	 * Delete photos by IDs with permission validation
	 * Cloudinary deletion first, then hard delete from database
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

			logger.info('Starting photo deletion', {
				photoIds: photoIds.length,
				requestingUserId,
			});

			// Step 1: Get photos with event details for permission validation
			const photos = await prisma.eventPhoto.findMany({
				where: {
					id: { in: photoIds },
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
				logger.warn('Photo deletion attempted but no photos found', {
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
			const allUrls = photos
				.flatMap((photo) => [photo.frontImageUrl, photo.backImageUrl, photo.backThumbnailUrl])
				.filter(Boolean) as string[];

			if (allUrls.length > 0) {
				try {
					await Promise.all(allUrls.map((url) => deleteFromCloudinary(url)));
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

			// Step 4: Hard delete from database
			try {
				const deleteResult = await prisma.eventPhoto.deleteMany({
					where: {
						id: { in: photoIds },
					},
				});

				logger.info('Photos deleted successfully', {
					requestingUserId,
					deletedCount: deleteResult.count,
				});

				return {
					success: true,
					deletedCount: deleteResult.count,
				};
			} catch (deleteError: any) {
				logger.error('Database deletion failed', {
					requestingUserId,
					error: deleteError.message,
				});

				return {
					success: false,
					error: PHOTO_ERRORS.DATABASE_DELETE_FAILED,
				};
			}
		} catch (error: any) {
			logger.error('Error in photo deletion', {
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
	async getEventPhotos(eventId: string, requestingUserId: string): Promise<GetEventPhotosResponse> {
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
				},
				include: {
					prompt: {
						select: {
							id: true,
							perspective: true,
							description: true,
							scheduledAtUtc: true,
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
					{ takenAtUtc: 'desc' }, // Most recent first
					{ createdAtUtc: 'desc' },
				],
			});

			const formattedPhotos = eventPhotos.map((photo) => ({
				id: photo.id,
				frontImageUrl: photo.frontImageUrl,
				backImageUrl: photo.backImageUrl,
				thumbnailUrl: photo.backThumbnailUrl,
				isDualCamera: photo.isDualCamera,
				takenAtUtc: photo.takenAtUtc.toISOString(),
				createdAt: photo.createdAtUtc.toISOString(),
				prompt: photo.prompt
					? {
							id: photo.prompt.id,
							perspective: photo.prompt.perspective,
							description: photo.prompt.description,
							scheduledAtUtc: photo.prompt.scheduledAtUtc.toISOString(),
							isDualCamera: photo.prompt.isDualCamera,
						}
					: null,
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
