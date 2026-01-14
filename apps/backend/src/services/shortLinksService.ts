import { Request } from 'express';
import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { SHORT_LINK_ERRORS } from '@constants/messages';
import { ShortLinkRedirectResult, ShortLinkAnalyticsResponse } from '@flow/shared';

export class ShortLinksService {
	/**
	 * Get the destination URL for a slug and track the event
	 */
	async redirectAndTrack(slug: string, req: Request): Promise<ShortLinkRedirectResult> {
		try {
			// Find the short link
			const shortLink = await prisma.shortLink.findUnique({
				where: { slug },
			});

			if (!shortLink) {
				logger.info('Short link not found', { slug });
				return {
					success: false,
					error: SHORT_LINK_ERRORS.NOT_FOUND
				};
			}

			// Extract request metadata
			const ipAddress = this.getClientIp(req);
			const userAgent = req.get('User-Agent') || null;
			const referer = req.get('Referer') || null;

			// Track the event asynchronously (don't wait for it)
			this.trackEvent(slug, ipAddress, userAgent, referer).catch(error => {
				logger.error('Failed to track short link event', {
					slug,
					error: error.message
				});
			});

			logger.info('Short link redirected', { slug, destinationUrl: shortLink.destinationUrl });

			return {
				success: true,
				destinationUrl: shortLink.destinationUrl,
			};
		} catch (error: any) {
			logger.error('redirectAndTrack failed', {
				slug,
				error: error.message
			});
			return {
				success: false,
				error: SHORT_LINK_ERRORS.FAILED_TO_REDIRECT
			};
		}
	}

	/**
	 * Track a short link event
	 */
	private async trackEvent(
		slug: string,
		ipAddress: string | null,
		userAgent: string | null,
		referer: string | null
	): Promise<void> {
		try {
			// First get the short link ID
			const shortLink = await prisma.shortLink.findUnique({
				where: { slug },
				select: { id: true },
			});

			if (!shortLink) {
				logger.warn('Cannot track event for non-existent short link', { slug });
				return;
			}

			// Get geolocation data if IP is available (placeholder for future implementation)
			const country = null;
			const city = null;

			await prisma.shortLinkEvent.create({
				data: {
					shortLinkId: shortLink.id,
					ipAddress,
					userAgent,
					referer,
					country,
					city,
				},
			});

			logger.info('Short link event tracked', { slug, shortLinkId: shortLink.id });
		} catch (error: any) {
			logger.error('trackEvent failed', {
				slug,
				error: error.message
			});
			throw error;
		}
	}

	/**
	 * Get analytics for a short link
	 */
	async getAnalytics(slug: string): Promise<ShortLinkAnalyticsResponse> {
		try {
			// Find the short link
			const shortLink = await prisma.shortLink.findUnique({
				where: { slug },
			});

			if (!shortLink) {
				logger.info('Short link not found for analytics', { slug });
				return {
					success: false,
					error: SHORT_LINK_ERRORS.NOT_FOUND
				};
			}

			// Get total clicks
			const totalClicks = await prisma.shortLinkEvent.count({
				where: { shortLinkId: shortLink.id },
			});

			// Get clicks in last 24 hours
			const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
			const clicksLast24Hours = await prisma.shortLinkEvent.count({
				where: {
					shortLinkId: shortLink.id,
					createdAtUtc: {
						gte: twentyFourHoursAgo,
					},
				},
			});

			// Get clicks in last hour
			const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
			const clicksLastHour = await prisma.shortLinkEvent.count({
				where: {
					shortLinkId: shortLink.id,
					createdAtUtc: {
						gte: oneHourAgo,
					},
				},
			});

			logger.info('Short link analytics retrieved', {
				slug,
				shortLinkId: shortLink.id,
				totalClicks,
				clicksLast24Hours,
				clicksLastHour
			});

			return {
				success: true,
				data: {
					slug: shortLink.slug,
					destinationUrl: shortLink.destinationUrl,
					totalClicks,
					clicksLast24Hours,
					clicksLastHour,
					createdAtUtc: shortLink.createdAtUtc,
				},
			};
		} catch (error: any) {
			logger.error('getAnalytics failed', {
				slug,
				error: error.message
			});
			return {
				success: false,
				error: SHORT_LINK_ERRORS.FAILED_TO_GET_ANALYTICS
			};
		}
	}

	/**
	 * Extract client IP from request
	 * Handles proxies and load balancers
	 */
	private getClientIp(req: Request): string | null {
		// Check common proxy headers in order of precedence
		const xForwardedFor = req.get('X-Forwarded-For');
		if (xForwardedFor) {
			// X-Forwarded-For can contain multiple IPs, take the first one
			const ips = xForwardedFor.split(',').map(ip => ip.trim());
			return ips[0];
		}

		const xRealIp = req.get('X-Real-IP');
		if (xRealIp) {
			return xRealIp;
		}

		// Fallback to Express req.ip
		return req.ip || null;
	}
}

export const shortLinksService = new ShortLinksService();
