import { apiService } from './api';
import {
	GetNotificationsResponse,
	MarkNotificationsAsReadResponse,
	GetUnreadCountResponse,
	RegisterPushTokenResponse,
	HasActivePushTokenResponse,
} from '@flow/shared/responses';
import { MarkNotificationsAsReadRequestBody, RegisterPushTokenRequestBody } from '@flow/shared/requests';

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

	async registerPushToken(
		token: string,
		platform: 'IOS' | 'ANDROID',
		deviceId?: string,
	): Promise<RegisterPushTokenResponse> {
		const requestBody: RegisterPushTokenRequestBody = { token, platform, deviceId };
		return apiService.post<RegisterPushTokenResponse>('/notifications/push-token', requestBody, {
			requireAuth: true,
		});
	}

	async hasActivePushTokenForDevice(deviceId: string): Promise<HasActivePushTokenResponse> {
		const encodedDeviceId = encodeURIComponent(deviceId);
		return apiService.get<HasActivePushTokenResponse>(
			`/notifications/push-token/status?deviceId=${encodedDeviceId}`,
			{
				requireAuth: true,
			},
		);
	}
}

export const notificationsService = new NotificationsService();
