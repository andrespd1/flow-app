export type NotificationVerb =
	| 'INVITE_RECEIVED'
	| 'INVITE_RESPONDED'
	| 'INVITE_REVOKED'
	| 'EVENT_UPDATED'
	| 'EVENT_CANCELED'
	| 'EVENT_STARTED'
	| 'EVENT_REMINDER';

export interface NotificationPayload {
	notificationId: string;
	type: 'INVITATIONS' | 'EVENT_UPDATES' | 'PHOTO_PROMPT';
	verb?: NotificationVerb;
	version: number;
	eventId?: string;
	promptId?: string;
	promptTitle?: string;
}

export function isValidNotificationPayload(data: any): data is NotificationPayload {
	if (!data || typeof data !== 'object') return false;
	if (!data.notificationId || typeof data.notificationId !== 'string') return false;
	if (!data.type || !['INVITATIONS', 'EVENT_UPDATES', 'PHOTO_PROMPT'].includes(data.type)) return false;
	if (typeof data.version !== 'number' || data.version !== 1) return false;
	return true;
}

export function validateRequiredFields(payload: NotificationPayload): boolean {
	// For INVITATIONS and EVENT_UPDATES, we need eventId and verb
	if (payload.type === 'INVITATIONS' || payload.type === 'EVENT_UPDATES') {
		if (!payload.eventId) return false;
		if (!payload.verb) return false;
	}

	// For PHOTO_PROMPT, we need eventId
	if (payload.type === 'PHOTO_PROMPT') {
		if (!payload.eventId) return false;
	}

	return true;
}
