import { Router } from 'express';
import { developmentOnly } from '@middleware/developmentMiddleware';
import { authenticateToken } from '@middleware/authMiddleware';
import { PushNotificationController } from '@controllers/pushNotificationController';

const router = Router();

router.post('/send-notification-dev', 
	developmentOnly, 
	PushNotificationController.sendTestNotification
);

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Get user notifications with cursor-based pagination
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: cursor
 *         schema:
 *           type: string
 *         description: Cursor for pagination (ISO 8601 timestamp)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Maximum number of notifications to return
 *     responses:
 *       200:
 *         description: Notifications retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 notifications:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       userId:
 *                         type: string
 *                       eventId:
 *                         type: string
 *                         nullable: true
 *                       type:
 *                         type: string
 *                         enum: [EVENT_UPDATES, PHOTO_PROMPT, INVITATIONS]
 *                       title:
 *                         type: string
 *                       body:
 *                         type: string
 *                       data:
 *                         type: object
 *                         nullable: true
 *                       scheduledForUtc:
 *                         type: string
 *                         format: date-time
 *                         nullable: true
 *                       sentAtUtc:
 *                         type: string
 *                         format: date-time
 *                         nullable: true
 *                       readAtUtc:
 *                         type: string
 *                         format: date-time
 *                         nullable: true
 *                       createdAtUtc:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     limit:
 *                       type: integer
 *                     nextCursor:
 *                       type: string
 *                       nullable: true
 *                     prevCursor:
 *                       type: string
 *                       nullable: true
 *                     hasNext:
 *                       type: boolean
 *                     hasPrev:
 *                       type: boolean
 *       400:
 *         description: Invalid request parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/', 
	authenticateToken, 
	PushNotificationController.getNotifications
);

export default router;