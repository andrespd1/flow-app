import { Expo, ExpoPushMessage, ExpoPushTicket } from 'expo-server-sdk';
import { DateTime } from 'luxon';
import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { getUtcNow } from '@utilities';
import { NOTIFICATION_ERRORS, USER_ERRORS } from '@constants/messages';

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
				include: {
					user: {
						include: {
							pushTokens: {
								where: {
									active: true,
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

	private async sendNotificationToUser(notification: any): Promise<{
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

			// Prepare push messages
			const messages: ExpoPushMessage[] = validTokens.map((token: string) => ({
				to: token,
				title: notification.title,
				body: notification.body,
				data: notification.data ?? {},
				sound: 'default',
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
					ticketErrors.push(
						`Token ${validTokens[index]}: ${errorTicket.message}`,
					);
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
}

export const pushNotificationService = new PushNotificationService();
