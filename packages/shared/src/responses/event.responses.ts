import { BaseResponse, Pagination } from './base.responses';
import {
	Event,
	EventListItem,
	EventDetails,
	AttendingEventItem,
} from '../entities/event.entity';
import { InvitationListItem } from '../entities/invitation.entity';
import { InvitationStatus } from '../enums';

export interface EventResponse extends BaseResponse {
	event?: Event;
}

export interface GetHostedEventsResponse extends BaseResponse {
	events?: EventListItem[];
	pagination?: Pagination;
}

export interface GetEventDetailsResponse extends BaseResponse {
	event?: EventDetails;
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

export interface RespondToInvitationResponse extends BaseResponse {
	invitation?: {
		id: string;
		status: InvitationStatus;
		respondedAt: string;
	};
}

export interface GetInvitationsResponse extends BaseResponse {
	invitations?: InvitationListItem[];
	pagination?: Pagination;
}

export interface GetAttendingEventsResponse extends BaseResponse {
	events?: AttendingEventItem[];
	pagination?: Pagination;
}

export interface DeleteEventResponse extends BaseResponse {
	message?: string;
	isCreatorDeletion?: boolean;
	actionTaken?: 'deleted' | 'cancelled' | 'removed';
}
