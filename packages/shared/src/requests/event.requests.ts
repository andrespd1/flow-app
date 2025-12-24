import { Event, LocationPlace } from 'src/entities';

export interface CreateEventRequestBody
	extends Pick<Event, 'title' | 'startDateUtc' | 'endDateUtc' | 'timezone'>,
		Partial<Pick<Event, 'description' | 'locationDetails' | 'visibility' | 'eventType'>> {
	locationPlace: LocationPlace;
}

export interface UpdateEventRequestBody
	extends Partial<
		Pick<
			Event,
			| 'title'
			| 'description'
			| 'startDateUtc'
			| 'endDateUtc'
			| 'timezone'
			| 'locationDetails'
			| 'visibility'
			| 'status'
			| 'eventType'
		>
	> {
	locationPlace?: LocationPlace;
}

export interface GetUserCalendarRequestQuery {
	month: number; // 1-12
	year: number;
}

export interface ClassifyEventRequestBody {
	title: string;
	startDateUtc: string;
	description?: string;
}
