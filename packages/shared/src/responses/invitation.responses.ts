import { Invitation, User, Event, LocationPlace } from 'src/entities';
import { BaseResponse, Pagination } from './base.responses';

export interface RespondToInvitationResponse extends BaseResponse {
	invitation?: Pick<Invitation, 'id' | 'status' | 'respondedAtUtc'>;
}

//TODO: Check this endpoint later if it is still valid
export interface GetInvitationsResponse extends BaseResponse {
	invitations?: Array<
		Pick<Invitation, 'id' | 'status' | 'createdAtUtc' | 'respondedAtUtc'> & {
			inviter: Pick<User, 'name' | 'profilePhotoUrl'>;
			event: Pick<Event, 'id' | 'title' | 'startDateUtc' | 'timezone'> & {
				locationPlace: Pick<LocationPlace, 'displayName'>;
			};
		}
	>;
	pagination?: Pagination;
}

export interface ResendInvitationResponse extends BaseResponse {
	invitation?: {
		id: string;
		attempts: number;
		lastAttemptSentAtUtc: string;
	};
}

export interface RevokeInvitationResponse extends BaseResponse {
	invitation?: {
		id: string;
		revokedAtUtc: string;
	};
}
