import { BaseResponse } from './base.responses';
import { User } from '../entities/user.entity';

export interface GetCurrentUserResponse extends BaseResponse {
	user?: Pick<
		User,
		| 'id'
		| 'phoneNumber'
		| 'username'
		| 'name'
		| 'profilePhotoUrl'
		| 'language'
		| 'timezone'
		| 'deletedAtUtc'
		| 'isProfileComplete'
		| 'hasAcceptedTerms'
	>;
}

export interface UpdateProfileResponse extends BaseResponse {
	user?: Pick<User, 'id' | 'phoneNumber' | 'name' | 'profilePhotoUrl' | 'language' | 'timezone'>;
}

export interface DeleteAccountResponse extends BaseResponse {
	message?: string;
}

export interface SearchUsersResponse extends BaseResponse {
	users?: Array<{
		id: string;
		name: string;
		username: string;
		profilePhotoUrl: string | null;
	}>;
}
