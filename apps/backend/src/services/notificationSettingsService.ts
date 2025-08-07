import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { USER_ERRORS, VALIDATION_ERRORS, NOTIFICATION_ERRORS } from '@constants/messages';
import type { NotificationSettingsResponse } from '@flow/shared/responses';
import type { UpdateNotificationSettingsRequestBody } from '@flow/shared/requests';
import { NotificationType } from '@flow/shared/enums';

export class NotificationSettingsService {
	async getNotificationSettings(userId: string): Promise<NotificationSettingsResponse> {
		try {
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

			const settings = await prisma.notificationSetting.findMany({
				where: { userId },
				orderBy: { notificationType: 'asc' },
			});

			const transformedSettings = settings.map((setting) => ({
				id: setting.id,
				userId: setting.userId,
				notificationType: setting.notificationType as NotificationType,
				enabled: setting.enabled,
				createdAtUtc: setting.createdAtUtc.toISOString(),
				updatedAtUtc: setting.updatedAtUtc.toISOString(),
			}));

			logger.info('Retrieved notification settings for user', {
				userId,
				settingsCount: transformedSettings.length,
			});

			return {
				success: true,
				settings: transformedSettings,
			};
		} catch (error: any) {
			logger.error('Error in getNotificationSettings service', {
				error: error.message,
				userId,
			});

			return {
				success: false,
				error: NOTIFICATION_ERRORS.FAILED_TO_FETCH,
			};
		}
	}

	async initializeNotificationSettings(userId: string): Promise<NotificationSettingsResponse> {
		try {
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

			const existingSettings = await prisma.notificationSetting.findMany({
				where: { userId },
			});

			if (existingSettings.length > 0) {
				logger.info('User already has notification settings initialized', {
					userId,
					existingCount: existingSettings.length,
				});

				return this.getNotificationSettings(userId);
			}

			const allNotificationTypes = Object.values(NotificationType);
			const settingsToCreate = allNotificationTypes.map((type) => ({
				userId,
				notificationType: type,
				enabled: true,
			}));

			const createdSettings = await prisma.notificationSetting.createMany({
				data: settingsToCreate,
			});

			logger.info('Initialized notification settings for user', {
				userId,
				createdCount: createdSettings.count,
			});

			return this.getNotificationSettings(userId);
		} catch (error: any) {
			logger.error('Error in initializeNotificationSettings service', {
				error: error.message,
				userId,
			});

			return {
				success: false,
				error: NOTIFICATION_ERRORS.FAILED_TO_CREATE,
			};
		}
	}

	async updateNotificationSettings(
		userId: string,
		updateData: UpdateNotificationSettingsRequestBody,
	): Promise<NotificationSettingsResponse> {
		try {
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

			if (!updateData.settings || updateData.settings.length === 0) {
				return {
					success: false,
					error: VALIDATION_ERRORS.ARRAY_REQUIRED,
				};
			}

			const validNotificationTypes = Object.values(NotificationType);

			for (const setting of updateData.settings) {
				if (!validNotificationTypes.includes(setting.notificationType)) {
					return {
						success: false,
						error: VALIDATION_ERRORS.INVALID_NOTIFICATION_TYPE,
					};
				}

				if (typeof setting.enabled !== 'boolean') {
					return {
						success: false,
						error: VALIDATION_ERRORS.BOOLEAN_REQUIRED,
					};
				}
			}

			const updatePromises = updateData.settings.map((setting) =>
				prisma.notificationSetting.upsert({
					where: {
						userId_notificationType: {
							userId,
							notificationType: setting.notificationType,
						},
					},
					update: {
						enabled: setting.enabled,
					},
					create: {
						userId,
						notificationType: setting.notificationType,
						enabled: setting.enabled,
					},
				}),
			);

			await Promise.all(updatePromises);

			logger.info('Updated notification settings for user', {
				userId,
				updatedCount: updateData.settings.length,
				settings: updateData.settings.map((s) => ({
					type: s.notificationType,
					enabled: s.enabled,
				})),
			});

			return this.getNotificationSettings(userId);
		} catch (error: any) {
			logger.error('Error in updateNotificationSettings service', {
				error: error.message,
				userId,
				updateData,
			});

			return {
				success: false,
				error: NOTIFICATION_ERRORS.FAILED_TO_UPDATE,
			};
		}
	}

	async isNotificationEnabled(userId: string, notificationType: NotificationType): Promise<boolean> {
		try {
			const setting = await prisma.notificationSetting.findUnique({
				where: {
					userId_notificationType: {
						userId,
						notificationType,
					},
				},
			});

			return setting ? setting.enabled : true;
		} catch (error: any) {
			logger.error('Error checking notification setting', {
				error: error.message,
				userId,
				notificationType,
			});

			return true;
		}
	}
}

export const notificationSettingsService = new NotificationSettingsService();
