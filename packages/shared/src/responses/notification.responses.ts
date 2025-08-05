import type { Notification } from '../entities';
import type { CursorPaginatedResponse, SimpleResponse } from './base.responses';

export interface GetNotificationsResponse extends CursorPaginatedResponse {
	notifications?: Notification[];
}

export interface MarkNotificationsAsReadResponse extends SimpleResponse {
	updatedCount?: number;
}