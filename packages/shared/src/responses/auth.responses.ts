import { BaseResponse, SimpleResponse } from './base.responses';
import { User } from '../entities/';

type UserBasicData = Pick<User, 'id' | 'phoneNumber' | 'name' | 'profilePhotoUrl'>;

export interface VerifyOTPResponse extends BaseResponse {
	token?: string;
	user?: UserBasicData;
	isProfileComplete?: boolean;
	termsAcceptedAtUtc?: string;
}

export interface CompleteProfileResponse extends BaseResponse {
	user?: UserBasicData;
}

export interface UpdatePhoneResponse extends BaseResponse {
	token?: string;
	user?: UserBasicData;
}

export interface LogoutResponse extends SimpleResponse {
	// Inherits success, message, and error from SimpleResponse
}
