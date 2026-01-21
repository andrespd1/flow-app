import { BaseResponse, SimpleResponse } from './base.responses';
import { User } from '../entities/';

export type UserBasicData = Pick<
	User,
	'id' | 'phoneNumber' | 'username' | 'name' | 'profilePhotoUrl' | 'isProfileComplete' | 'hasAcceptedTerms'
>;

export interface VerifyOTPResponse extends BaseResponse {
	token?: string;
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
	isProfileComplete?: boolean;
	hasAcceptedTerms?: boolean;
}

export interface CompleteProfileResponse extends BaseResponse {
	user?: Omit<UserBasicData, 'isProfileComplete' | 'hasAcceptedTerms'>;
}

export interface UpdatePhoneResponse extends BaseResponse {
	token?: string;
	user?: Omit<UserBasicData, 'isProfileComplete' | 'hasAcceptedTerms'>;
}

export interface CheckUsernameAvailabilityResponse extends BaseResponse {
	available?: boolean;
}

export interface LogoutResponse extends SimpleResponse {
	// Inherits success, message, and error from SimpleResponse
}
