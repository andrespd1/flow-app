import { EventVisibility, EventStatus } from '../enums';

export interface CreateEventRequestBody {
	title: string;
	description?: string;
	startDate: string;
	endDate: string;
	locationName: string;
	locationLat: number;
	locationLng: number;
	locationDetails?: string;
	visibility?: EventVisibility;
	timezone: string; // IANA timezone identifier (e.g., "America/Bogota", "Europe/London")
}

export interface UpdateEventRequestBody {
	title?: string;
	description?: string;
	startDate?: string;
	endDate?: string;
	locationName?: string;
	locationLat?: number;
	locationLng?: number;
	coverPhotoUrl?: string;
	visibility?: EventVisibility;
	status?: EventStatus;
	timezone?: string; // IANA timezone identifier (e.g., "America/Bogota", "Europe/London")
}

export interface SendInvitationsRequest {
	eventId: string;
	userIds?: string[]; // Registered users to invite
	phoneNumbers?: string[]; // Unregistered users to invite via phone/SMS
}
