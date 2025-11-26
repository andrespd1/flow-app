import { SearchUsersResponse } from '@flow/shared/responses';
import { apiService } from './api';

interface SearchUsersOptions {
	signal?: AbortSignal;
	limit?: number;
	excludeUserIds?: string[];
}

class UsersService {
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
