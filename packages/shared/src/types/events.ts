import { EventVisibility, EventStatus, InvitationStatus } from '../enums';
import { BaseResponse, Pagination } from './responses';

// Weather data interface
export interface WeatherData {
	provider: 'openweathermap';
	fetchedAt: string;
	forecast: {
		temperature: {
			current: number;
			min: number;
			max: number;
			feelsLike: number;
			unit: 'celsius';
		};
		condition: {
			main: string;
			description: string;
			icon: string;
		};
		humidity: number;
		pressure: number;
		visibility: number;
		precipitation: {
			probability: number;
			rain?: number;
			snow?: number;
		};
		wind: {
			speed: number;
			direction: number;
			gust?: number;
		};
		uv: number;
		sunrise: string;
		sunset: string;
	};
}

// Shared types

// Base Event type (full data from database)
export interface Event {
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
}

// Simplified Event type for list views
export interface EventListItem {
	id: string;
	title: string;
	description: string | null;
	startDate: string;
	endDate: string | null;
	locationName: string | null;
	country: string | null;
	coverPhotoUrl: string | null;
	visibility: EventVisibility;
	status: EventStatus;
	creatorId: string;
}

// Event details with weather data
export interface EventDetails extends Event {
	creator?: {
		id: string;
		name: string;
		profilePhotoUrl: string | null;
	};
	weather?: WeatherData;
}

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
}

// Response types
export interface EventResponse extends BaseResponse {
	event?: Event;
}

export interface GetHostedEventsResponse extends BaseResponse {
	events?: EventListItem[];
	pagination?: Pagination;
}

export interface GetEventDetailsResponse extends BaseResponse {
	event?: EventDetails;
}


// Send invitations types
export interface SendInvitationsRequest {
	userIds?: string[]; // Registered users to invite
	phoneNumbers?: string[]; // Unregistered users to invite via phone/SMS
}

export interface SendInvitationsResponse extends BaseResponse {
	results?: {
		registeredUsers: {
			total: number;
			successful: number;
			failed: number;
			details: {
				userId: string;
				success: boolean;
				error?: string;
			}[];
		};
		phoneNumbers: {
			total: number;
			successful: number;
			failed: number;
			details: {
				phoneNumber: string;
				success: boolean;
				error?: string;
				userCreated?: boolean; // If we created a user for this phone number
			}[];
		};
	};
}

// Respond to invitation types
export interface RespondToInvitationResponse extends BaseResponse {
	invitation?: {
		id: string;
		status: InvitationStatus;
		respondedAt: string;
	};
}

// Invitation list types (for invitation management)
export interface InvitationListItem {
	id: string;
	status: InvitationStatus;
	respondedAt: string | null;
	createdAt: string;
	inviter: {
		name: string;
		profilePhotoUrl: string | null;
	};
	event: {
		id: string;
		title: string;
		startDate: string;
		locationName: string | null;
		coverPhotoUrl: string | null;
	};
}

export interface GetInvitationsResponse extends BaseResponse {
	invitations?: InvitationListItem[];
	pagination?: Pagination;
}

// Attending events types (for schedule/calendar view)
export interface AttendingEventItem {
	id: string;
	title: string;
	description: string | null;
	startDate: string;
	endDate: string | null;
	locationName: string | null;
	country: string | null;
	coverPhotoUrl: string | null;
	status: EventStatus;
	host: {
		name: string;
		profilePhotoUrl: string | null;
	};
	attendanceInfo: {
		acceptedAt: string;
		totalAttendees: number;
	};
}

export interface GetAttendingEventsResponse extends BaseResponse {
	events?: AttendingEventItem[];
	pagination?: Pagination;
}

// Delete/Remove event response
export interface DeleteEventResponse extends BaseResponse {
	message?: string;
	isCreatorDeletion?: boolean;
	actionTaken?: 'deleted' | 'cancelled' | 'removed';
}
