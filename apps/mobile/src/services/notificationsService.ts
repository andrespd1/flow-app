import { apiService } from './api';
import {
	GetNotificationsResponse,
	MarkNotificationsAsReadResponse,
	GetUnreadCountResponse,
} from '@flow/shared/responses';
import { MarkNotificationsAsReadRequestBody } from '@flow/shared/requests';

class NotificationsService {
	async getNotifications(cursor?: string, limit: number = 20): Promise<GetNotificationsResponse> {
		const params = new URLSearchParams();
		if (cursor) params.append('cursor', cursor);
		params.append('limit', limit.toString());

		const queryString = params.toString();
		const endpoint = `/notifications${queryString ? `?${queryString}` : ''}`;

		return apiService.get<GetNotificationsResponse>(endpoint, { requireAuth: true });
	}

	async markNotificationsAsRead(notificationIds: string[]): Promise<MarkNotificationsAsReadResponse> {
		const requestBody: MarkNotificationsAsReadRequestBody = { notificationIds };
		return apiService.put<MarkNotificationsAsReadResponse>('/notifications/read', requestBody, {
			requireAuth: true,
		});
	}

	async getUnreadCount(): Promise<GetUnreadCountResponse> {
		return apiService.get<GetUnreadCountResponse>('/notifications/unread-count', {
			requireAuth: true,
		});
	}
}

export const notificationsService = new NotificationsService();
