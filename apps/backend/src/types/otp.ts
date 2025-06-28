export type OTPChannel = 'sms' | 'call' | 'whatsapp';

export interface SendOTPRequest {
	to: string;
	channel: OTPChannel;
	customMessage?: string;
}

export interface SendOTPResponse {
	success: boolean;
	sid?: string;
	error?: string;
}

export interface ValidateOTPRequest {
	to: string;
	code: string;
}

export interface ValidateOTPResponse {
	success: boolean;
	status?: string;
	error?: string;
}
