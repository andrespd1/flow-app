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
	HOST = 'HOST',
}

export enum NotificationType {
	EVENT_UPDATES = 'EVENT_UPDATES',
	PHOTO_PROMPT = 'PHOTO_PROMPT',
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

export enum Locale {
	EN = 'en',
	ES = 'es',
}
