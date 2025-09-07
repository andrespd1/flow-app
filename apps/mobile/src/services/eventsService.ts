import { GetUpcomingEventsResponse } from '@flow/shared/responses';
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
}

export const eventsService = new EventsService();
