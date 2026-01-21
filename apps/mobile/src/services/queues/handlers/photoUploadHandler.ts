import { File } from 'expo-file-system';
import { apiService } from '@src/services/api';
import { optimisticMissionService } from './optimisticMissionService';
import { QueueActionHandler, PhotoUploadQueueItem, ActionResult } from '../types';
import { UploadPhotoResponse } from '@flow/shared/responses';
import { analyticsService } from '@src/services/analytics';

export class PhotoUploadHandler implements QueueActionHandler<PhotoUploadQueueItem> {
	readonly type = 'PHOTO_UPLOAD';

	/**
	 * Execute photo upload
	 */
	async execute(item: PhotoUploadQueueItem): Promise<ActionResult> {
		try {
			const { backImagePath, frontImagePath, promptId } = item.payload;

			// Create FormData
			const formData = new FormData();

			formData.append('backImage', {
				uri: backImagePath,
				type: 'image/jpeg',
				name: 'back_camera.jpg',
			} as any);

			formData.append('frontImage', {
				uri: frontImagePath,
				type: 'image/jpeg',
				name: 'front_camera.jpg',
			} as any);

			// Upload via API service
			const response = await apiService.postFormData<UploadPhotoResponse>(
				`/photo-prompts/${promptId}/upload`,
				formData,
				{ requireAuth: true },
			);

			if (response.success && response.eventPhoto) {
				return { success: true };
			} else {
				return {
					success: false,
					error: response.error || 'Upload failed',
				};
			}
		} catch (error) {
			const errorMessage = this.parseError(error);
			const shouldRetry = !this.isAuthError(error);

			return {
				success: false,
				error: errorMessage,
				shouldRetry,
			};
		}
	}

	/**
	 * Called on successful upload
	 */
	async onSuccess(item: PhotoUploadQueueItem): Promise<void> {
		// Track photo prompt completion
		if (item.payload.eventId) {
			analyticsService.track('event_photo_prompt_completed', {
				event_id: item.payload.eventId,
				photo_prompt_id: item.payload.promptId,
			});
		}

		// Clear optimistic state
		await optimisticMissionService.clearPendingMission(item.payload.promptId);

		// Cleanup files
		await this.cleanupFiles(item);
	}

	/**
	 * Called on permanent failure
	 */
	async onFailure(item: PhotoUploadQueueItem, error: string): Promise<void> {
		console.log(`Photo upload failed permanently for prompt ${item.payload.promptId}:`, error);

		// Clear optimistic state
		await optimisticMissionService.clearPendingMission(item.payload.promptId);

		// Cleanup files
		await this.cleanupFiles(item);
	}

	/**
	 * Determine if error should trigger retry
	 */
	shouldRetry(item: PhotoUploadQueueItem, error: string): boolean {
		// Don't retry on authentication errors
		if (error.includes('Authentication failed') || error.includes('401')) {
			return false;
		}

		return true;
	}

	/**
	 * Cleanup local image files
	 */
	private async cleanupFiles(item: PhotoUploadQueueItem): Promise<void> {
		try {
			const backImageFile = new File(item.payload.backImagePath);
			const frontImageFile = new File(item.payload.frontImagePath);

			if (backImageFile.exists) {
				backImageFile.delete();
			}

			if (frontImageFile.exists) {
				frontImageFile.delete();
			}
		} catch (error) {
			console.error('Failed to cleanup image files:', error);
		}
	}

	/**
	 * Parse error from axios response
	 */
	private parseError(error: any): string {
		if (error.response) {
			const status = error.response.status;

			if (status === 401) {
				return 'Authentication failed';
			}

			return `Server error: ${status}`;
		} else if (error.request) {
			return 'Network error - no response received';
		} else {
			return error.message || 'Unknown error';
		}
	}

	/**
	 * Check if error is authentication related
	 */
	private isAuthError(error: any): boolean {
		return error.response?.status === 401;
	}
}

export const photoUploadHandler = new PhotoUploadHandler();
