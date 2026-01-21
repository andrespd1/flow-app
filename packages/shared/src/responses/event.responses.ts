import { BaseResponse, Pagination, CursorPagination } from './base.responses';
import { Event, UpcomingEvent, WeatherData, PastFeedEvent, ActiveEvent } from '../entities/event.entity';
import { InvitationStatus } from '../enums';
import { User } from 'src/entities/user.entity';
import { LocationPlace } from 'src/entities';

export interface EventResponse extends BaseResponse {
	event?: Event;
}

export interface GetHostedEventsResponse extends BaseResponse {
	events?: Array<
		Pick<Event, 'id' | 'title' | 'startDateUtc' | 'timezone' | 'status'> & {
			locationPlace: Pick<LocationPlace, 'displayName'>;
			photosCount: number;
			attendeesCount: number;
		}
	>;
	pagination?: Pagination;
}

export interface GetEventDetailsResponse extends BaseResponse {
	details?: Pick<
		Event,
		'id' | 'title' | 'description' | 'startDateUtc' | 'endDateUtc' | 'timezone' | 'locationDetails' | 'status'
	> & {
		locationPlace: Pick<
			LocationPlace,
			'displayName' | 'latitude' | 'longitude' | 'city' | 'state' | 'country'
		>;
		creator: Pick<User, 'id' | 'name' | 'profilePhotoUrl'>;
		weather: WeatherData | null;
	};
	gallery?: {
		submissions: Array<{
			id: string;
			photoPromptId: string;
			photoPromptTitle: string;
			photoPromptScheduledAt: string;
			submittedBy: {
				userId: string;
				name: string;
				profilePictureUrl: string | null;
			};
			submittedAt: string;
			frontUrl: string;
			rearUrl: string;
			thumbnailUrl: string;
		}>;
		photoPrompts: Array<{
			id: string;
			title: string;
			body: string;
			description: string;
			locale: string;
			hash: string;
			scheduledAt: string;
			assignedUsers: Array<{
				userId: string;
				name: string;
				profilePictureUrl: string | null;
			}>;
		}>;
		totalPhotos: number;
		totalMissions: number;
	};
	guests?: {
		totalCount: number;
		users: Array<
			Pick<User, 'id' | 'name' | 'profilePhotoUrl' | 'phoneNumber'> & {
				invitationStatus: InvitationStatus;
				invitationId: string;
			}
		>;
	};
}

export interface SendInvitationsResponse extends BaseResponse {
	results?: {
		registeredUsers: {
			total: number;
			successful: number;
			failed: number;
			details: {
				userId: string;
				success: boolean;
				error?: string;
			}[];
		};
		phoneNumbers: {
			total: number;
			successful: number;
			failed: number;
			details: {
				phoneNumber: string;
				success: boolean;
				error?: string;
				userCreated?: boolean; // If we created a user for this phone number
			}[];
		};
	};
}
export interface GetUpcomingEventsResponse extends BaseResponse {
	events?: Array<UpcomingEvent>;
	pagination?: CursorPagination;
}

export interface DeleteEventResponse extends BaseResponse {
	message?: string;
	isCreatorDeletion?: boolean;
	actionTaken?: 'deleted' | 'cancelled' | 'removed';
}

export interface DailyCalendarData {
	date: string; // YYYY-MM-DD format
	pastEventsCount: number;
	upcomingEventsCount: number;
	totalEvents: number;
}

export interface GetUserCalendarResponse extends BaseResponse {
	calendar?: {
		[date: string]: DailyCalendarData;
	};
	month?: number;
	year?: number;
}

export interface ClassifyEventResponse extends BaseResponse {
	eventType?: string;
}

export interface GetPastEventsResponse extends BaseResponse {
	events?: PastFeedEvent[];
	pagination?: CursorPagination;
}

export interface GetActiveEventsResponse extends BaseResponse {
	events?: ActiveEvent[];
}

export interface GetNextEventDateResponse extends BaseResponse {
	date?: string | null; // YYYY-MM-DD format or null if no upcoming events
}

export interface GetMonthlySummaryResponse extends BaseResponse {
	totalEventsCount?: number;
	eventsByDate?: {
		[date: string]: {
			count: number;
			eventIds: string[];
		};
	};
}

export interface GetBasicEventInfoResponse extends BaseResponse {
	basicInfo?: Pick<
		Event,
		| 'id'
		| 'title'
		| 'description'
		| 'startDateUtc'
		| 'endDateUtc'
		| 'timezone'
		| 'locationDetails'
		| 'eventType'
		| 'status'
		| 'creatorId'
	> & {
		locationPlace: LocationPlace;
	};
}
