import { EventVisibility, EventStatus } from '../enums';

// Request types
export interface CreateEventRequestBody {
	title: string;
	description?: string;
	startDate: string;
	endDate?: string;
	locationName?: string;
	locationLat?: number;
	locationLng?: number;
	coverPhotoUrl?: string;
	visibility?: EventVisibility;
}

// Response types
export interface CreateEventResponse {
	success: boolean;
	event?: {
		id: string;
		title: string;
		description: string | null;
		startDate: string;
		endDate: string | null;
		locationName: string | null;
		locationLat: number | null;
		locationLng: number | null;
		country: string | null;
		coverPhotoUrl: string | null;
		eventType: string | null;
		visibility: EventVisibility;
		status: EventStatus;
		creatorId: string;
		createdAt: string;
		updatedAt: string;
	};
	error?: string;
}
