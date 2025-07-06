import { BaseResponse } from './base';
import { UserProfile, UserProfileExtended } from '../entities/user';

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

export interface UpdateProfileResponse {
	success: boolean;
	user?: UserProfileExtended;
	error?: string;
}