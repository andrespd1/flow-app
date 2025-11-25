import { User } from 'src/entities';
import { OTPChannel } from '../enums';

export interface SendOTPRequestBody {
	phoneNumber: string;
	channel: OTPChannel;
}

export interface VerifyOTPRequestBody {
	phoneNumber: string;
	code: string;
}

export interface CompleteProfileRequestBody
	extends Partial<Pick<User, 'name' | 'username' | 'language' | 'timezone'>> {}

export interface AcceptTermsRequestBody extends Pick<User, 'termsVersion'> {}

export interface UpdatePhoneRequestBody {
	newPhoneNumber: string;
	code: string;
}
