import { Expo, ExpoPushMessage, ExpoPushTicket } from 'expo-server-sdk';
import { DateTime } from 'luxon';
import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { getUtcNow } from '@utilities';
import { NOTIFICATION_ERRORS, USER_ERRORS, VALIDATION_ERRORS, SUCCESS_MESSAGES } from '@constants/messages';
import type {
	GetNotificationsResponse,
	MarkNotificationsAsReadResponse,
	GetUnreadCountResponse,
	HasActivePushTokenResponse,
	SimpleResponse,
} from '@flow/shared/responses';
import { NotificationType } from '@flow/shared/enums';
import type { TokenPlatform } from '@prisma/client';
import { NotificationToSend } from '@src/types/notifications';
import { translate } from '@config/i18n';

export class PushNotificationService {
	private readonly expo: Expo;

	constructor() {
		this.expo = new Expo();
	}

	async sendScheduledNotifications(): Promise<{
		totalNotifications: number;
		successCount: number;
		errorCount: number;
		errors: string[];
	}> {
		const now = DateTime.utc().toJSDate();
		const errors: string[] = [];
		let successCount = 0;
		let errorCount = 0;

		try {
			// Find notifications that should be sent now
			const notificationsToSend = await prisma.notification.findMany({
				where: {
					scheduledForUtc: {
						lte: now,
					},
					sentAtUtc: null,
				},
				select: {
					id: true,
					title: true,
					body: true,
					data: true,
					eventId: true,
					user: {
						select: {
							id: true,
							language: true,
							pushTokens: {
								where: {
									active: true,
								},
								select: {
									token: true,
								},
							},
						},
					},
				},
			});

			if (notificationsToSend.length === 0) {
				logger.debug('No scheduled notifications to send');
				return {
					totalNotifications: 0,
					successCount: 0,
					errorCount: 0,
					errors: [],
				};
			}

			logger.info(`Found ${notificationsToSend.length} notifications to send`);

			// Process each notification
			for (const notification of notificationsToSend) {
				try {
					const result = await this.sendNotificationToUser(notification);
					if (result.success) {
						successCount++;
					} else {
						errorCount++;
						errors.push(`Notification ${notification.id}: ${result.error}`);
					}
				} catch (error: any) {
					errorCount++;
					errors.push(`Notification ${notification.id}: ${error.message}`);
					logger.error('Error processing notification', {
						notificationId: notification.id,
						error: error.message,
					});
				}
			}

			return {
				totalNotifications: notificationsToSend.length,
				successCount,
				errorCount,
				errors,
			};
		} catch (error: any) {
			logger.error('Error in sendScheduledNotifications', {
				error: error.message,
			});
			throw error;
		}
	}

	// Method to manually send a notification (for testing)
	async sendNotification(
		userId: string,
		title: string,
		body: string,
		data?: any,
	): Promise<{ success: boolean; error?: string }> {
		try {
			const user = await prisma.user.findUnique({
				where: { id: userId },
				include: {
					pushTokens: {
						where: { active: true },
					},
				},
			});

			if (!user) {
				return { success: false, error: USER_ERRORS.NOT_FOUND };
			}

			// Create notification record
			const notification = await prisma.notification.create({
				data: {
					userId,
					type: 'PHOTO_PROMPT', // You might want to add more types
					title,
					body,
					data,
					scheduledForUtc: DateTime.utc().toJSDate(), // Send immediately (UTC)
				},
			});

			// Send immediately
			const result = await this.sendNotificationToUser({
				...notification,
				user,
			});

			return result;
		} catch (error: any) {
			logger.error('Error in sendNotification', {
				error: error.message,
				userId,
			});

			return {
				success: false,
				error: error.message,
			};
		}
	}

	async getNotifications(
		userId: string,
		cursor?: string,
		limit: number = 20,
	): Promise<GetNotificationsResponse> {
		try {
			// Validate limit
			if (limit < 1 || limit > 100) {
				return {
					success: false,
					error: VALIDATION_ERRORS.INVALID_LIMIT,
				};
			}

			// Check if user exists and is not deleted
			const user = await prisma.user.findUnique({
				where: { id: userId },
				select: { id: true, deletedAtUtc: true, language: true },
			});

			if (!user) {
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			if (user.deletedAtUtc) {
				return {
					success: false,
					error: USER_ERRORS.ACCOUNT_DELETED,
				};
			}

			// Build cursor condition
			const whereCondition: any = {
				userId,
				sentAtUtc: {
					not: null, // Only show notifications that have been sent
				},
			};

			if (cursor) {
				// Cursor is the createdAtUtc timestamp
				// For "most recent first" pagination, we want notifications created before the cursor
				whereCondition.createdAtUtc = {
					lt: new Date(cursor),
				};
			}

			// Fetch notifications with cursor-based pagination
			const notifications = await prisma.notification.findMany({
				where: whereCondition,
				orderBy: {
					createdAtUtc: 'desc', // Most recent first
				},
				take: limit + 1, // Fetch one extra to determine if there's a next page
				include: {
					event: {
						select: {
							id: true,
							title: true,
						},
					},
				},
			});

			// Determine if there are more notifications
			const hasNext = notifications.length > limit;
			const hasMore = hasNext;

			// Remove the extra notification if present
			const actualNotifications = hasNext ? notifications.slice(0, limit) : notifications;

			// Generate next cursor from the last notification
			const nextCursor =
				actualNotifications.length > 0 && hasMore
					? actualNotifications.at(-1)?.createdAtUtc.toISOString()
					: undefined;

			// Generate previous cursor from the first notification
			const prevCursor =
				cursor && actualNotifications.length > 0
					? actualNotifications[0].createdAtUtc.toISOString()
					: undefined;

			// Transform notifications to match the shared entity interface
			const transformedNotifications = actualNotifications.map((notification) => {
				const data = notification?.data as Record<string, any>;

				return {
					id: notification.id,
					userId: notification.userId,
					eventId: notification.eventId,
					type: notification.type as NotificationType,
					title: translate(user.language, notification.title, data?.translationParams),
					body: translate(user.language, notification.body, data?.translationParams),
					data: notification.data,
					scheduledForUtc: notification.scheduledForUtc?.toISOString() || null,
					sentAtUtc: notification.sentAtUtc?.toISOString() || null,
					readAtUtc: notification.readAtUtc?.toISOString() || null,
					createdAtUtc: notification.createdAtUtc.toISOString(),
				};
			});

			logger.info('Retrieved notifications for user', {
				userId,
				count: transformedNotifications.length,
				hasNext: hasMore,
				cursor,
			});

			return {
				success: true,
				notifications: transformedNotifications,
				pagination: {
					limit,
					nextCursor,
					prevCursor,
					hasNext: hasMore,
					hasPrev: !!cursor,
				},
			};
		} catch (error: any) {
			logger.error('Error in getNotifications service', {
				error: error.message,
				userId,
				cursor,
				limit,
			});

			return {
				success: false,
				error: NOTIFICATION_ERRORS.FAILED_TO_FETCH,
			};
		}
	}

	async markNotificationsAsRead(
		userId: string,
		notificationIds: string[],
	): Promise<MarkNotificationsAsReadResponse> {
		try {
			// Validate input
			if (!notificationIds || notificationIds.length === 0) {
				return {
					success: false,
					error: VALIDATION_ERRORS.ARRAY_REQUIRED,
				};
			}

			// Check if user exists and is not deleted
			const user = await prisma.user.findUnique({
				where: { id: userId },
				select: { id: true, deletedAtUtc: true },
			});

			if (!user) {
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			if (user.deletedAtUtc) {
				return {
					success: false,
					error: USER_ERRORS.ACCOUNT_DELETED,
				};
			}

			// Update notifications to mark them as read
			// Only update notifications that belong to this user and are not already read
			const updateResult = await prisma.notification.updateMany({
				where: {
					id: {
						in: notificationIds,
					},
					userId,
					readAtUtc: null, // Only update unread notifications
				},
				data: {
					readAtUtc: getUtcNow(),
				},
			});

			logger.info('Notifications marked as read', {
				userId,
				requestedIds: notificationIds.length,
				updatedCount: updateResult.count,
			});

			// Check if some notifications were not found or already read
			if (updateResult.count === 0) {
				return {
					success: false,
					error: NOTIFICATION_ERRORS.NO_UNREAD_NOTIFICATIONS_FOUND,
				};
			}

			return {
				success: true,
				updatedCount: updateResult.count,
				message: `${updateResult.count} notification${updateResult.count === 1 ? '' : 's'} marked as read`,
			};
		} catch (error: any) {
			logger.error('Error in markNotificationsAsRead service', {
				error: error.message,
				userId,
				notificationIds,
			});

			return {
				success: false,
				error: NOTIFICATION_ERRORS.FAILED_TO_UPDATE,
			};
		}
	}

	async getUnreadCount(userId: string): Promise<GetUnreadCountResponse> {
		try {
			// Check if user exists and is not deleted
			const user = await prisma.user.findUnique({
				where: { id: userId, deletedAtUtc: null },
				select: { id: true },
			});

			if (!user) {
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			// Count unread notifications for the user
			const unreadCount = await prisma.notification.count({
				where: {
					userId,
					readAtUtc: null,
					sentAtUtc: {
						not: null,
					},
				},
			});

			logger.debug('Retrieved unread notification count', {
				userId,
				unreadCount,
			});

			return {
				success: true,
				unreadCount,
			};
		} catch (error: any) {
			logger.error('Error in getUnreadCount service', {
				error: error.message,
				userId,
			});

			return {
				success: false,
				error: NOTIFICATION_ERRORS.FAILED_TO_FETCH,
			};
		}
	}

	async registerPushToken(
		userId: string,
		token: string,
		platform: TokenPlatform,
		deviceId?: string,
	): Promise<SimpleResponse> {
		try {
			// Validate token format
			if (!Expo.isExpoPushToken(token)) {
				return {
					success: false,
					error: NOTIFICATION_ERRORS.INVALID_PUSH_TOKEN,
				};
			}

			// Check if user exists and is not deleted
			const user = await prisma.user.findUnique({
				where: { id: userId, deletedAtUtc: null },
				select: { id: true },
			});

			if (!user) {
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			// If deviceId provided, deactivate old tokens from same device
			if (deviceId) {
				await prisma.pushToken.updateMany({
					where: {
						userId,
						deviceId,
						token: { not: token },
					},
					data: {
						active: false,
					},
				});
			}

			await prisma.pushToken.upsert({
				where: {
					userId_token: {
						userId,
						token,
					},
				},
				update: {
					active: true,
					platform,
					deviceId,
					lastUsedAtUtc: getUtcNow(),
				},
				create: {
					userId,
					token,
					platform,
					active: true,
					deviceId,
					lastUsedAtUtc: getUtcNow(),
				},
			});

			logger.info('Push token registered successfully', {
				userId,
				platform,
				deviceId: deviceId || 'unknown',
			});

			return {
				success: true,
				message: SUCCESS_MESSAGES.PUSH_TOKEN_REGISTERED,
			};
		} catch (error: any) {
			logger.error('Error registering push token', {
				error: error.message,
				userId,
				platform,
			});

			return {
				success: false,
				error: NOTIFICATION_ERRORS.FAILED_TO_REGISTER_TOKEN,
			};
		}
	}

	async hasActivePushTokenForDevice(userId: string, deviceId: string): Promise<HasActivePushTokenResponse> {
		try {
			// Check if user exists and is not deleted
			const user = await prisma.user.findUnique({
				where: { id: userId, deletedAtUtc: null },
				select: { id: true },
			});

			if (!user) {
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			// Check for active push tokens for this specific device
			const activeTokenCount = await prisma.pushToken.count({
				where: {
					userId,
					deviceId,
					active: true,
				},
			});

			logger.debug('Checked active push token for device', {
				userId,
				deviceId,
				hasActiveToken: activeTokenCount > 0,
			});

			return {
				success: true,
				hasActiveToken: activeTokenCount > 0,
			};
		} catch (error: any) {
			logger.error('Error checking active push token for device', {
				error: error.message,
				userId,
				deviceId,
			});

			return {
				success: false,
				error: NOTIFICATION_ERRORS.FAILED_TO_FETCH,
			};
		}
	}

	// ================================================
	// PRIVATE METHODS / HELPERS
	// ================================================

	private async sendNotificationToUser(notification: NotificationToSend): Promise<{
		success: boolean;
		error?: string;
	}> {
		try {
			const pushTokens = notification.user.pushTokens;

			if (pushTokens.length === 0) {
				logger.warn('User has no active push tokens', {
					userId: notification.user.id,
					notificationId: notification.id,
				});

				// Mark as sent even if no tokens (to avoid retry)
				await prisma.notification.update({
					where: { id: notification.id },
					data: { sentAtUtc: getUtcNow() },
				});

				return {
					success: false,
					error: NOTIFICATION_ERRORS.NO_ACTIVE_TOKENS,
				};
			}

			// Validate push tokens
			const validTokens = pushTokens
				.map((pt: any) => pt.token)
				.filter((token: string) => Expo.isExpoPushToken(token));

			if (validTokens.length === 0) {
				logger.warn('User has no valid Expo push tokens', {
					userId: notification.user.id,
					notificationId: notification.id,
					tokenCount: pushTokens.length,
				});

				// Mark as sent to avoid retry
				await prisma.notification.update({
					where: { id: notification.id },
					data: { sentAtUtc: getUtcNow() },
				});

				return {
					success: false,
					error: NOTIFICATION_ERRORS.NO_VALID_EXPO_TOKENS,
				};
			}

			const userLocale = notification.user.language;
			const localizedTitle = translate(userLocale, notification.title, notification?.data?.translationParams);
			const localizedBody = translate(userLocale, notification.body, notification?.data?.translationParams);

			// Prepare push messages
			const messages: ExpoPushMessage[] = validTokens.map((token: string) => ({
				to: token,
				title: localizedTitle,
				body: localizedBody,
				data: {
					...notification.data,
					notificationId: notification.id,
					eventId: notification.eventId,
				},
				sound: 'notification.wav',
				priority: 'high',
			}));

			// Send push notifications
			const tickets = await this.expo.sendPushNotificationsAsync(messages);

			// Check for errors in tickets
			let hasErrors = false;
			const ticketErrors: string[] = [];

			tickets.forEach((ticket: ExpoPushTicket, index: number) => {
				if (ticket.status === 'error') {
					const errorTicket = ticket;
					hasErrors = true;
					ticketErrors.push(`Token ${validTokens[index]}: ${errorTicket.message}`);
					logger.error('Push notification error', {
						notificationId: notification.id,
						token: validTokens[index],
						error: errorTicket.message,
						details: errorTicket.details,
					});
				}
			});

			// Mark notification as sent
			await prisma.notification.update({
				where: { id: notification.id },
				data: { sentAtUtc: getUtcNow() },
			});

			if (hasErrors && ticketErrors.length === validTokens.length) {
				// All tokens failed
				return {
					success: false,
					error: `All tokens failed: ${ticketErrors.join(', ')}`,
				};
			}

			logger.info('Push notification sent successfully', {
				notificationId: notification.id,
				userId: notification.user.id,
				tokenCount: validTokens.length,
				errorCount: ticketErrors.length,
			});

			return {
				success: true,
			};
		} catch (error: any) {
			logger.error('Error sending notification to user', {
				notificationId: notification.id,
				userId: notification.user.id,
				error: error.message,
			});

			return {
				success: false,
				error: error.message,
			};
		}
	}
}

export const pushNotificationService = new PushNotificationService();
