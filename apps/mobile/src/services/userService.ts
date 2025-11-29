import { apiService } from './api';
import type { GetCurrentUserResponse } from '@flow/shared/responses';

class UserService {
	async getCurrentUser(): Promise<GetCurrentUserResponse> {
		return apiService.get<GetCurrentUserResponse>('/users/me', { requireAuth: true });
	}
}

export const userService = new UserService();
