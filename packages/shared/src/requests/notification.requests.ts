export interface GetNotificationsRequestQuery {
	cursor?: string;
	limit?: number;
}

export interface MarkNotificationsAsReadRequestBody {
	notificationIds: string[];
}

export interface RegisterPushTokenRequestBody {
	token: string;
	platform: 'IOS' | 'ANDROID';
	deviceId?: string;
}

export interface HasActivePushTokenForDeviceRequestQuery {
	deviceId: string;
}