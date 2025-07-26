import { BaseResponse } from './base.responses';
import { UserProfile } from '../entities/user.entity';

export interface VerifyOTPResponse {
	success: boolean;
	token?: string;
	user?: UserProfile;
	isNewUser?: boolean;
	error?: string;
}

export interface CompleteProfileResponse {
	success: boolean;
	user?: UserProfile;
	error?: string;
}

export interface AcceptTermsResponse extends BaseResponse {
	message?: string;
}

export interface UpdatePhoneResponse extends BaseResponse {
	token?: string;
	user?: UserProfile;
}

