export interface SendInvitationsRequest {
	eventId: string;
	userIds?: string[]; // Registered users to invite
	phoneNumbers?: string[]; // Unregistered users to invite via phone/SMS
}