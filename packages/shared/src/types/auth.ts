export type OTPChannel = 'sms' | 'call' | 'whatsapp';

// Request types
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
}

export interface UpdateProfileRequestBody {
	name?: string;
	profilePhotoUrl?: string;
	language?: string;
}

// Response types
export interface SendOTPResponse {
	success: boolean;
	message?: string;
	error?: string;
}

export interface VerifyOTPResponse {
	success: boolean;
	token?: string;
	user?: {
		id: string;
		phoneNumber: string;
		name: string;
		profilePhotoUrl: string | null;
	};
	isNewUser?: boolean;
	error?: string;
}

export interface CompleteProfileResponse {
	success: boolean;
	user?: {
		id: string;
		phoneNumber: string;
		name: string;
		profilePhotoUrl: string | null;
	};
	error?: string;
}

export interface UpdateProfileResponse {
	success: boolean;
	user?: {
		id: string;
		phoneNumber: string;
		name: string;
		profilePhotoUrl: string | null;
		language: string | null;
		hasCompletedProfile: boolean;
		createdAt: string;
		updatedAt: string;
	};
	error?: string;
}
