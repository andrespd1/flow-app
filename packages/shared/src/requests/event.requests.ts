import { Event } from 'src/entities';

export interface CreateEventRequestBody
	extends Pick<
			Event,
			| 'title'
			| 'startDate'
			| 'endDate'
			| 'locationName'
			| 'locationLat'
			| 'locationLng'
			| 'timezone'
		>,
		Partial<Pick<Event, 'description' | 'locationDetails' | 'visibility'>> {}

export interface UpdateEventRequestBody
	extends Partial<
		Pick<
			Event,
			| 'title'
			| 'description'
			| 'startDate'
			| 'endDate'
			| 'timezone'
			| 'locationName'
			| 'locationLat'
			| 'locationLng'
			| 'locationDetails'
			| 'visibility'
			| 'status'
		>
	> {}

export interface GetUserCalendarRequestQuery {
	month: number; // 1-12
	year: number;
}

export interface ClassifyEventRequestBody {
	title: string;
	startDate: string; 
	description?: string;
}
