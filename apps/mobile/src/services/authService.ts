import { SendOTPRequestBody, VerifyOTPRequestBody, AcceptTermsRequestBody, OTPChannel } from '@flow/shared';
import { VerifyOTPResponse, SimpleResponse, CompleteProfileResponse, CheckUsernameAvailabilityResponse } from '@flow/shared/responses';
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

	async checkUsernameAvailability(username: string, signal?: AbortSignal): Promise<CheckUsernameAvailabilityResponse> {
		try {
			return apiService.get<CheckUsernameAvailabilityResponse>(
				`/auth/check-username/${encodeURIComponent(username)}`,
				{ config: { signal } }
			);
		} catch (error: any) {
			// Don't log AbortError
			if (error.name !== 'AbortError') {
				console.error('Check username availability error:', error);
			}
			return {
				success: false,
				error: 'Network error. Please try again.',
			};
		}
	}

	async completeProfile(
		name: string,
		username: string,
		language: string,
		timezone: string,
		profilePhotoUri?: string
	): Promise<CompleteProfileResponse> {
		try {
			// Create FormData for multipart upload
			const formData = new FormData();
			formData.append('name', name);
			formData.append('username', username);
			formData.append('language', language);
			formData.append('timezone', timezone);

			// Add profile photo if provided
			if (profilePhotoUri) {
				formData.append('profilePhoto', {
					uri: profilePhotoUri,
					type: 'image/jpeg',
					name: 'profile.jpg',
				} as any);
			}

			// Authenticated endpoint - requires auth token
			return apiService.postFormData<CompleteProfileResponse>('/auth/complete-profile', formData, { requireAuth: true });
		} catch (error) {
			console.error('Complete profile error:', error);
			return {
				success: false,
				error: 'Network error. Please try again.',
			};
		}
	}

	async acceptTerms(termsVersion: string): Promise<SimpleResponse> {
		const requestBody: AcceptTermsRequestBody = {
			termsVersion,
		};

		return apiService.post<SimpleResponse>('/auth/terms-acceptance', requestBody, { requireAuth: true });
	}

	async logout(): Promise<SimpleResponse> {
		return apiService.post<SimpleResponse>('/auth/logout', undefined, { requireAuth: true });
	}
}

export const authService = new AuthService();
