import { GetUpcomingEventsResponse, ClassifyEventResponse } from '@flow/shared/responses';
import { ClassifyEventRequestBody } from '@flow/shared/requests';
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
}

export const eventsService = new EventsService();
