import { OTPChannel } from '../enums';

export interface SendOTPRequestBody {
	phoneNumber: string;
	channel: OTPChannel;
}

export interface VerifyOTPRequestBody {
	phoneNumber: string;
	code: string;
}

export interface CompleteProfileRequestBody {
	name: string;
	language: string;
	timezone: string; // IANA timezone identifier (e.g., "America/Bogota", "Europe/London")
}

export interface UpdateProfileRequestBody {
	name?: string;
	profilePhotoUrl?: string;
	language?: string;
	timezone?: string; // IANA timezone identifier (e.g., "America/Bogota", "Europe/London")
}
