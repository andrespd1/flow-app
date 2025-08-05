import type { Notification } from '../entities';
import type { CursorPaginatedResponse } from './base.responses';

export interface GetNotificationsResponse extends CursorPaginatedResponse {
	notifications?: Notification[];
}