import { SendOTPRequestBody, VerifyOTPRequestBody, OTPChannel } from '@flow/shared';
import { VerifyOTPResponse, SimpleResponse } from '@flow/shared/responses';
import { apiService } from './api';

class AuthService {
	async sendOTP(phoneNumber: string, channel: OTPChannel = OTPChannel.SMS): Promise<SimpleResponse> {
		const requestBody: SendOTPRequestBody = {
			phoneNumber,
			channel,
		};

		return apiService.post<SimpleResponse>('/auth/send-otp', requestBody);
	}

	async verifyOTP(phoneNumber: string, code: string): Promise<VerifyOTPResponse> {
		const requestBody: VerifyOTPRequestBody = {
			phoneNumber,
			code,
		};

		return apiService.post<VerifyOTPResponse>('/auth/verify-otp', requestBody);
	}
}

export const authService = new AuthService();
