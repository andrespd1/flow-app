import { BaseResponse, Pagination } from './base.responses';
import {
	Event,
	AttendingEventItem,
	WeatherData,
} from '../entities/event.entity';
import { InvitationListItem } from '../entities/invitation.entity';
import { InvitationStatus } from '../enums';
import { User } from 'src/entities/user.entity';
import { EventPhoto, PhotoPrompt } from 'src/entities';

export interface EventResponse extends BaseResponse {
	event?: Event;
}

export interface GetHostedEventsResponse extends BaseResponse {
	events?: Pick<
		Event,
		| 'id'
		| 'title'
		| 'description'
		| 'startDate'
		| 'endDate'
		| 'locationName'
		| 'country'
		| 'visibility'
		| 'status'
		| 'creatorId'
	>[];
	pagination?: Pagination;
}

export interface GetEventDetailsResponse extends BaseResponse {
	details?: Pick<
		Event,
		| 'id'
		| 'title'
		| 'description'
		| 'startDate'
		| 'endDate'
		| 'timezone'
		| 'locationName'
		| 'locationLat'
		| 'locationLng'
		| 'locationDetails'
		| 'status'
	> & {
		creator: Pick<User, 'id' | 'name' | 'profilePhotoUrl'>;
		weather: WeatherData | null;
	};
	gallery?: {
		photoCount: number;
		photoPrompts: Pick<PhotoPrompt, 'description'> & {
			photosPerUser: Pick<
				EventPhoto,
				| 'backImageUrl'
				| 'backThumbnailUrl'
				| 'frontImageUrl'
				| 'frontThumbnailUrl'
				| 'takenAt'
			> &
				{
					authorName: string; // user.name
					authorProfilePicture: string | null; //user.profilePhotoUrl
				}[];
		};
	};
	guests?: {
		totalCount: number;
		users: Pick<User, 'id' | 'name' | 'profilePhotoUrl'> &
			{
				invitationStatus: InvitationStatus;
			}[];
	}[];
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
