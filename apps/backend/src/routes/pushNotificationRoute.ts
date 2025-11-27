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

/**
 * @swagger
 * /api/notifications/read:
 *   put:
 *     summary: Mark one or multiple notifications as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - notificationIds
 *             properties:
 *               notificationIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 minItems: 1
 *                 description: Array of notification IDs to mark as read
 *                 example: ["clh123abc", "clh456def"]
 *     responses:
 *       200:
 *         description: Notifications marked as read successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 updatedCount:
 *                   type: integer
 *                   description: Number of notifications that were actually updated
 *                   example: 2
 *                 message:
 *                   type: string
 *                   example: "2 notifications marked as read"
 *       400:
 *         description: Invalid request parameters or no unread notifications found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                   example: "No unread notifications found with the provided IDs"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.put('/read',
	authenticateToken,
	PushNotificationController.markNotificationsAsRead
);

/**
 * @swagger
 * /api/notifications/unread-count:
 *   get:
 *     summary: Get count of unread notifications for the authenticated user
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Unread count retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 unreadCount:
 *                   type: integer
 *                   description: Number of unread notifications
 *                   example: 5
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get('/unread-count',
	authenticateToken,
	PushNotificationController.getUnreadCount
);

export default router;