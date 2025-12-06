import { apiService } from './api';
import type { GetCurrentUserResponse } from '@flow/shared/responses';
import type { UpdateProfileResponse } from '@flow/shared/responses';

class UserService {
	async getCurrentUser(): Promise<GetCurrentUserResponse> {
		return apiService.get<GetCurrentUserResponse>('/users/me', { requireAuth: true });
	}

	async updateProfilePhoto(photoUri: string): Promise<UpdateProfileResponse> {
		const formData = new FormData();
		formData.append('profilePhoto', {
			uri: photoUri,
			type: 'image/jpeg',
			name: 'profile-photo.jpg',
		} as any);

		return apiService.putFormData<UpdateProfileResponse>('/users/profile', formData, { requireAuth: true });
	}
}

export const userService = new UserService();
