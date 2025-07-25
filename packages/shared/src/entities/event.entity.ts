import { EventVisibility, EventStatus } from '../enums';
import { UserBasic } from './user.entity';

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
	endDate: string | null;
	locationName: string | null;
	locationLat: number | null;
	locationLng: number | null;
	country: string | null;
	coverPhotoUrl: string | null;
	eventType: string | null;
	visibility: EventVisibility;
	status: EventStatus;
	timezone: string | null; // IANA timezone identifier
	promptsGenerated: boolean;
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
	creator?: UserBasic;
	weather?: WeatherData;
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