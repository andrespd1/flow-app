import { Request, Response } from 'express';
import { pushNotificationService } from '@services/pushNotificationService';
import logger from '@config/logger';
import { OPERATION_ERRORS } from '@src/constants/messages';

interface SendTestNotificationRequest {
	userId: string;
	title: string;
	body: string;
	data?: any;
}

export class PushNotificationController {
	static async sendTestNotification(
		req: Request,
		res: Response,
	): Promise<void> {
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

			const result = await pushNotificationService.sendNotification(
				userId,
				title,
				body,
				data,
			);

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
}