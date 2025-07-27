import { BaseResponse } from './base.responses';
import { User } from '../entities/';

type UserBasicData = Pick<
	User,
	'id' | 'phoneNumber' | 'name' | 'profilePhotoUrl'
>;

export interface VerifyOTPResponse extends BaseResponse {
	token?: string;
	user?: UserBasicData;
	isNewUser?: boolean;
}

export interface CompleteProfileResponse extends BaseResponse {
	user?: UserBasicData;
}

export interface UpdatePhoneResponse extends BaseResponse {
	token?: string;
	user?: UserBasicData;
}
