export interface GetNotificationsRequestQuery {
	cursor?: string;
	limit?: number;
}

export interface MarkNotificationsAsReadRequestBody {
	notificationIds: string[];
}