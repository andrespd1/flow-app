import { Router } from 'express';
import { developmentOnly } from '@middleware/developmentMiddleware';
import { PushNotificationController } from '@controllers/pushNotificationController';

const router = Router();

router.post('/send-notification-dev', 
	developmentOnly, 
	PushNotificationController.sendTestNotification
);

export default router;