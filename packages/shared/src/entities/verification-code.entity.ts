// Verification Code entity

export interface VerificationCode {
	id: string;
	phoneNumber: string;
	status: string;
	twilioSid: string | null;
	createdAtUtc: string;
	verifiedAtUtc: string | null;
}