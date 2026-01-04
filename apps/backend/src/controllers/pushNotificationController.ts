import { Request, Response, NextFunction } from 'express';
import { pushNotificationService } from '@services/pushNotificationService';
import logger from '@config/logger';
import { OPERATION_ERRORS, AUTH_ERRORS, VALIDATION_ERRORS, NOTIFICATION_ERRORS } from '@constants/messages';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import type {
	GetNotificationsRequestQuery,
	MarkNotificationsAsReadRequestBody,
	RegisterPushTokenRequestBody,
} from '@flow/shared/requests';

interface SendTestNotificationRequest {
	userId: string;
	title: string;
	body: string;
	data?: any;
}

export class PushNotificationController {
	static async sendTestNotification(req: Request, res: Response): Promise<void> {
		try {
			const { userId, title, body, data } = req.body as SendTestNotificationRequest;

			if (!userId || !title || !body) {
				res.status(400).json({
					success: false,
					error: 'userId, title, and body are required',
				});
				return;
			}

			logger.info('Sending test notification', {
				userId,
				title,
				body,
			});

			const result = await pushNotificationService.sendNotification(userId, title, body, data);

			if (result.success) {
				res.status(200).json({
					success: true,
					message: 'Test notification sent successfully',
				});
			} else {
				res.status(400).json({
					success: false,
					error: result.error,
				});
			}
		} catch (error: any) {
			logger.error('Error in sendTestNotification', {
				error: error.message,
			});

			res.status(500).json({
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			});
		}
	}

	static async getNotifications(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			const { cursor, limit } = req.query as GetNotificationsRequestQuery;
			const parsedLimit = limit ? parseInt(limit.toString(), 10) : 20;

			// Validate limit if provided
			if (limit && (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 100)) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.INVALID_LIMIT,
				});
				return;
			}

			logger.debug('Get notifications request received', {
				userId: req.user.userId,
				cursor,
				limit: parsedLimit,
			});

			const result = await pushNotificationService.getNotifications(req.user.userId, cursor, parsedLimit);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error: any) {
			logger.error('Error in getNotifications controller', {
				error: error.message,
				userId: req.user?.userId,
			});

			res.status(500).json({
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			});
		}
	}

	static async markNotificationsAsRead(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			const { notificationIds } = req.body as MarkNotificationsAsReadRequestBody;

			// Validate required fields
			if (!notificationIds) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.ARRAY_REQUIRED,
				});
				return;
			}

			if (!Array.isArray(notificationIds)) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.ARRAY_REQUIRED,
				});
				return;
			}

			if (notificationIds.length === 0) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.ARRAY_REQUIRED,
				});
				return;
			}

			// Validate that all IDs are strings
			const invalidIds = notificationIds.filter((id) => typeof id !== 'string' || !id.trim());
			if (invalidIds.length > 0) {
				res.status(400).json({
					success: false,
					error: 'All notification IDs must be non-empty strings',
				});
				return;
			}

			logger.debug('Mark notifications as read request received', {
				userId: req.user.userId,
				notificationCount: notificationIds.length,
			});

			const result = await pushNotificationService.markNotificationsAsRead(req.user.userId, notificationIds);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error: any) {
			logger.error('Error in markNotificationsAsRead controller', {
				error: error.message,
				userId: req.user?.userId,
			});

			res.status(500).json({
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			});
		}
	}

	static async getUnreadCount(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			logger.debug('Get unread count request received', {
				userId: req.user.userId,
			});

			const result = await pushNotificationService.getUnreadCount(req.user.userId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error: any) {
			logger.error('Error in getUnreadCount controller', {
				error: error.message,
				userId: req.user?.userId,
			});

			res.status(500).json({
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			});
		}
	}

	static async registerPushToken(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			const { token, platform, deviceId } = req.body as RegisterPushTokenRequestBody;

			// Validate required fields
			if (!token) {
				res.status(400).json({
					success: false,
					error: NOTIFICATION_ERRORS.PUSH_TOKEN_REQUIRED,
				});
				return;
			}

			if (!platform) {
				res.status(400).json({
					success: false,
					error: NOTIFICATION_ERRORS.PLATFORM_REQUIRED,
				});
				return;
			}

			// Validate platform value
			if (platform !== 'IOS' && platform !== 'ANDROID') {
				res.status(400).json({
					success: false,
					error: NOTIFICATION_ERRORS.INVALID_PLATFORM,
				});
				return;
			}

			logger.debug('Register push token request received', {
				userId: req.user.userId,
				platform,
				deviceId: deviceId || 'not provided',
			});

			const result = await pushNotificationService.registerPushToken(
				req.user.userId,
				token,
				platform,
				deviceId,
			);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error: any) {
			logger.error('Error in registerPushToken controller', {
				error: error.message,
				userId: req.user?.userId,
			});

			res.status(500).json({
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			});
		}
	}

	static async hasActivePushTokenForDevice(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			const deviceId = req.query.deviceId as string | undefined;

			if (!deviceId) {
				res.status(400).json({
					success: false,
					error: 'deviceId is required',
				});
				return;
			}

			logger.debug('Check active push token for device request received', {
				userId: req.user.userId,
				deviceId,
			});

			const result = await pushNotificationService.hasActivePushTokenForDevice(req.user.userId, deviceId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error: any) {
			logger.error('Error in hasActivePushTokenForDevice controller', {
				error: error.message,
				userId: req.user?.userId,
			});

			res.status(500).json({
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			});
		}
	}
}
