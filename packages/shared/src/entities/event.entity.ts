import { EventVisibility, EventStatus } from '../enums';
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

// Base Event type (full data from database)
export interface Event {
	id: string;
	title: string;
	description: string | null;
	startDate: string;
	endDate: string;
	timezone: string; // IANA timezone identifier
	locationName: string;
	locationLat: number;
	locationLng: number;
	locationDetails: string | null;
	country: string | null;
	eventType: string | null;
	visibility: EventVisibility;
	status: EventStatus;
	promptsGenerated: boolean;
	creatorId: string;
	deletedAtUtc: string | null;
	createdAtUtc: string;
	updatedAtUtc: string;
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
