import { Event, LocationPlace } from 'src/entities';

export interface CreateEventRequestBody
	extends Pick<Event, 'title' | 'startDate' | 'endDate' | 'timezone'>,
		Partial<Pick<Event, 'description' | 'locationDetails' | 'visibility' | 'eventType'>> {
	locationPlace: LocationPlace;
}

export interface UpdateEventRequestBody
	extends Partial<
		Pick<
			Event,
			| 'title'
			| 'description'
			| 'startDate'
			| 'endDate'
			| 'timezone'
			| 'locationDetails'
			| 'visibility'
			| 'status'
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
	startDate: string;
	description?: string;
}
