import type { JoinWaitlistRequestBody } from '@flow/shared/requests';
import { apiClient } from './api';
import { BaseResponse } from '@flow/shared';

export class WaitlistService {
	async joinWaitlist(email: string, source?: string): Promise<BaseResponse> {
		const requestBody: JoinWaitlistRequestBody = {
			email,
			source,
		};

		return apiClient<BaseResponse>('/api/waitlist', {
			method: 'POST',
			body: JSON.stringify(requestBody),
		});
	}
}

export const waitlistService = new WaitlistService();
