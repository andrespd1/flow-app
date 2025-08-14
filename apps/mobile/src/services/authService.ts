import { SendOTPRequestBody, OTPChannel } from '@flow/shared';
import { apiService, ApiResponse } from './api';

export interface SendOTPResponse {
  success: boolean;
  message?: string;
}

class AuthService {
  async sendOTP(phoneNumber: string, channel: OTPChannel = OTPChannel.SMS): Promise<ApiResponse<SendOTPResponse>> {
    const requestBody: SendOTPRequestBody = {
      phoneNumber,
      channel,
    };

    return apiService.post<SendOTPResponse>('/auth/send-otp', requestBody);
  }
}

export const authService = new AuthService();