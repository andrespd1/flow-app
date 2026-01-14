import { BaseResponse } from './base.responses';

/**
 * Internal response for redirect service (not sent to client)
 * Contains destination URL for controller to perform redirect
 */
export interface ShortLinkRedirectResult extends BaseResponse {
	destinationUrl?: string;
}

/**
 * Response for short link analytics endpoint
 */
export interface ShortLinkAnalyticsResponse extends BaseResponse {
	data?: {
		slug: string;
		destinationUrl: string;
		totalClicks: number;
		clicksLast24Hours: number;
		clicksLastHour: number;
		createdAtUtc: Date;
	};
}
