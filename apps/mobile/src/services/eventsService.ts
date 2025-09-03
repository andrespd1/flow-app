import { GetUpcomingEventsResponse } from '@flow/shared/responses';
import { apiService } from './api';

class EventsService {
	async getUpcomingEvents(page: number = 1, pageSize: number = 10): Promise<GetUpcomingEventsResponse> {
		const queryParams = new URLSearchParams({
			page: page.toString(),
			pageSize: pageSize.toString(),
		});

		return apiService.get<GetUpcomingEventsResponse>(`/events/upcoming?${queryParams}`, { requireAuth: true });
	}
}

export const eventsService = new EventsService();