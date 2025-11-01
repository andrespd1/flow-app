import {
	GetUpcomingEventsResponse,
	ClassifyEventResponse,
	EventResponse,
	GetEventDetailsResponse,
} from '@flow/shared/responses';
import { ClassifyEventRequestBody, CreateEventRequestBody } from '@flow/shared/requests';
import { apiService } from './api';

class EventsService {
	async getUpcomingEvents(cursor?: string, pageSize: number = 10): Promise<GetUpcomingEventsResponse> {
		const queryParams = new URLSearchParams({
			pageSize: pageSize.toString(),
		});

		if (cursor) {
			queryParams.set('cursor', cursor);
		}

		return apiService.get<GetUpcomingEventsResponse>(`/events/upcoming?${queryParams}`, {
			requireAuth: true,
		});
	}

	async getEventDetails(eventId: string): Promise<GetEventDetailsResponse> {
		return apiService.get<GetEventDetailsResponse>(`/events/${eventId}`, {
			requireAuth: true,
		});
	}

	async classifyEvent(
		title: string,
		startDate: string,
		description?: string,
	): Promise<ClassifyEventResponse> {
		const requestBody: ClassifyEventRequestBody = {
			title,
			startDate,
			description,
		};

		return apiService.post<ClassifyEventResponse>('/events/classify', requestBody, {
			requireAuth: true,
		});
	}

	async createEvent(eventData: CreateEventRequestBody): Promise<EventResponse> {
		return apiService.post<EventResponse>('/events/create', eventData, {
			requireAuth: true,
		});
	}
}

export const eventsService = new EventsService();
