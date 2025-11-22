import { EventVisibility, EventStatus } from '../enums';
import type { LocationPlace } from './location-place.entity';

// Weather data interface
export interface WeatherData {
	temperature: number;
	feelsLike: number;
	minTemperature: number;
	maxTemperature: number;
	condition: string;
	icon: string;
}

// Base Event type (full data from database)
export interface Event {
	id: string;
	title: string;
	description: string | null;
	startDateUtc: string;
	endDateUtc: string;
	timezone: string; // IANA timezone identifier
	locationPlaceId: string;
	locationPlace: LocationPlace;
	locationDetails: string | null;
	eventType: string | null;
	visibility: EventVisibility;
	status: EventStatus;
	promptsGenerated: boolean;
	creatorId: string;
	deletedAtUtc: string | null;
	createdAtUtc: string;
	updatedAtUtc: string;
}

export type UpcomingEvent = Pick<Event, 'id' | 'title' | 'startDateUtc' | 'timezone' | 'eventType'> & {
	locationPlace: Pick<LocationPlace, 'displayName'>;
	attendeesCount: number;
	isAccepted: boolean;
};
