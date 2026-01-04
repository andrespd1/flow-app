import type { Notification } from '../entities';
import type { BaseResponse, CursorPaginatedResponse, SimpleResponse } from './base.responses';

export interface GetNotificationsResponse extends CursorPaginatedResponse {
	notifications?: Notification[];
}

export interface MarkNotificationsAsReadResponse extends SimpleResponse {
	updatedCount?: number;
}

export interface GetUnreadCountResponse extends BaseResponse {
	unreadCount?: number;
}

export interface HasActivePushTokenResponse extends BaseResponse {
	hasActiveToken?: boolean;
}
