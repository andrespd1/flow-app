import { BaseResponse } from './base.responses';
import { UserProfileExtended } from '../entities/user.entity';

export interface GetCurrentUserResponse extends BaseResponse {
	user?: UserProfileExtended & { deletedAt?: Date | null };
}

export interface UpdateProfileResponse {
	success: boolean;
	user?: UserProfileExtended;
	error?: string;
}

export interface DeleteAccountResponse extends BaseResponse {
	message?: string;
}
