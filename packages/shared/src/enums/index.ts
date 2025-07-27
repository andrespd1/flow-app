export enum EventVisibility {
	PRIVATE = 'PRIVATE',
	FRIENDS = 'FRIENDS',
	PUBLIC = 'PUBLIC',
}

export enum EventStatus {
	DRAFT = 'DRAFT',
	UPCOMING = 'UPCOMING',
	ACTIVE = 'ACTIVE',
	COMPLETED = 'COMPLETED',
	CANCELLED = 'CANCELLED',
}

export enum InvitationStatus {
	PENDING = 'PENDING',
	ACCEPTED = 'ACCEPTED',
	DECLINED = 'DECLINED',
}

export enum NotificationType {
	EVENT_REMINDERS = 'EVENT_REMINDERS',
	PHOTO_PROMPTS = 'PHOTO_PROMPTS',
	INVITATIONS = 'INVITATIONS',
}

export enum TokenPlatform {
	IOS = 'IOS',
	ANDROID = 'ANDROID',
}

export enum OTPChannel {
	SMS = 'sms',
	CALL = 'call',
	WHATSAPP = 'whatsapp',
}
