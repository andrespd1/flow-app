import { SearchUsersResponse, GetCurrentUserResponse, UpdateProfileResponse, DeleteAccountResponse } from '@flow/shared/responses';
import { UpdateProfileRequestBody } from '@flow/shared/requests';
import { apiService, ApiResponse } from './api';

interface SearchUsersOptions {
	signal?: AbortSignal;
	limit?: number;
	excludeUserIds?: string[];
}

class UsersService {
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

	async updateProfile(data: UpdateProfileRequestBody): Promise<UpdateProfileResponse> {
		return apiService.put<UpdateProfileResponse>('/users/profile', data, { requireAuth: true });
	}

	async deleteAccount(): Promise<ApiResponse<DeleteAccountResponse>> {
		return apiService.delete<DeleteAccountResponse>('/users/account', { requireAuth: true });
	}

	async searchUsers(query: string, options?: SearchUsersOptions): Promise<SearchUsersResponse> {
		try {
			const params = new URLSearchParams({ q: query });

			if (options?.limit !== undefined) {
				params.append('limit', options.limit.toString());
			}

			if (options?.excludeUserIds && options.excludeUserIds.length > 0) {
				params.append('excludeUserIds', options.excludeUserIds.join(','));
			}

			return apiService.get<SearchUsersResponse>(
				`/users/search?${params.toString()}`,
				{ config: { signal: options?.signal }, requireAuth: true }
			);
		} catch (error: any) {
			// Don't log AbortError
			if (error.name !== 'AbortError') {
				console.error('Search users error:', error);
			}
			return {
				success: false,
				error: 'Network error. Please try again.',
			};
		}
	}
}

export const usersService = new UsersService();
