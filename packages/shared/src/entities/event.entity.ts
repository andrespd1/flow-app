import { EventVisibility, EventStatus } from '../enums';
// Weather data interface
export interface WeatherData {
	temperature: number;
	feelsLike: number;
	minTemerature: number;
	maxTemperature: number;
	condition: string;
	icon: string;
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

export type UpcomingEvent = Pick<
	Event,
	'id' | 'title' | 'startDate' | 'timezone' | 'locationName' | 'eventType'
> & {
	attendeesCount: number;
	isAccepted: boolean;
};
