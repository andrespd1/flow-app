import {
	GetUpcomingEventsResponse,
	ClassifyEventResponse,
	EventResponse,
	GetEventDetailsResponse,
	GetPastEventsResponse,
	GetActiveEventsResponse,
	GetNextEventDateResponse,
	GetMonthlySummaryResponse,
	GetBasicEventInfoResponse,
	BaseResponse,
} from '@flow/shared/responses';
import {
	ClassifyEventRequestBody,
	CreateEventRequestBody,
	UpdateEventRequestBody,
} from '@flow/shared/requests';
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

	async getPastEvents(cursor?: string, pageSize: number = 10): Promise<GetPastEventsResponse> {
		const queryParams = new URLSearchParams({
			pageSize: pageSize.toString(),
		});

		if (cursor) {
			queryParams.set('cursor', cursor);
		}

		return apiService.get<GetPastEventsResponse>(`/events/past?${queryParams}`, {
			requireAuth: true,
		});
	}

	async getActiveEvents(): Promise<GetActiveEventsResponse> {
		return apiService.get<GetActiveEventsResponse>('/events/active', {
			requireAuth: true,
		});
	}

	async getEventDetails(eventId: string): Promise<GetEventDetailsResponse> {
		return apiService.get<GetEventDetailsResponse>(`/events/${eventId}`, {
			requireAuth: true,
			config: { timeout: 30000 },
		});
	}

	async classifyEvent(
		title: string,
		startDateUtc: string,
		description?: string,
	): Promise<ClassifyEventResponse> {
		const requestBody: ClassifyEventRequestBody = {
			title,
			startDateUtc,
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

	async getNextEventDate(userId: string): Promise<GetNextEventDateResponse> {
		return apiService.get<GetNextEventDateResponse>(`/events/getNextEventDate/${userId}`, {
			requireAuth: true,
		});
	}

	async getMonthlySummary(userId: string, month: number, year: number): Promise<GetMonthlySummaryResponse> {
		const queryParams = new URLSearchParams({
			userId,
			month: month.toString(),
			year: year.toString(),
		});

		return apiService.get<GetMonthlySummaryResponse>(`/events/getMonthlySummary?${queryParams}`, {
			requireAuth: true,
		});
	}

	async getBasicEventInfo(eventId: string): Promise<GetBasicEventInfoResponse> {
		return apiService.get<GetBasicEventInfoResponse>(`/events/${eventId}/basic-info`, {
			requireAuth: true,
		});
	}

	async updateEvent(eventId: string, eventData: UpdateEventRequestBody): Promise<EventResponse> {
		return apiService.patch<EventResponse>(`/events/${eventId}`, eventData, {
			requireAuth: true,
		});
	}

	async deleteEvent(eventId: string): Promise<BaseResponse> {
		return apiService.delete<BaseResponse>(`/events/${eventId}`, {
			requireAuth: true,
		});
	}

	async removeParticipation(eventId: string): Promise<BaseResponse> {
		return apiService.delete<BaseResponse>(`/events/${eventId}/remove-participation`, {
			requireAuth: true,
		});
	}
}

export const eventsService = new EventsService();
