import { UploadPhotoResponse, GetEventPhotoPromptsResponse } from '@flow/shared/responses';
import { apiService } from './api';

class PhotoPromptsService {
	async getEventPhotoPrompts(eventId: string): Promise<GetEventPhotoPromptsResponse> {
		return apiService.get<GetEventPhotoPromptsResponse>(`/photo-prompts/${eventId}`, {
			requireAuth: true,
		});
	}

	async uploadPhotos(
		promptId: string,
		backImageUri: string,
		frontImageUri: string,
		caption?: string,
	): Promise<UploadPhotoResponse> {
		const formData = new FormData();

		formData.append('backImage', {
			uri: backImageUri,
			type: 'image/jpeg',
			name: 'back_camera.jpg',
		} as any);

		formData.append('frontImage', {
			uri: frontImageUri,
			type: 'image/jpeg',
			name: 'front_camera.jpg',
		} as any);

		if (caption) {
			formData.append('caption', caption);
		}

		return apiService.postFormData<UploadPhotoResponse>(`/photo-prompts/${promptId}/upload`, formData, {
			requireAuth: true,
		});
	}
}

export const photoPromptsService = new PhotoPromptsService();
