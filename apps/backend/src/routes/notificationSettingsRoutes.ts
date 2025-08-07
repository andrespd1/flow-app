import express from 'express';
import { NotificationSettingsController } from '@controllers/notificationSettingsController';
import { authenticateToken } from '@middleware/authMiddleware';

const router = express.Router();

/**
 * @swagger
 * /api/notification-settings:
 *   get:
 *     summary: Get current user's notification settings
 *     tags: [Notification Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved notification settings
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 settings:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: "cuid123"
 *                       userId:
 *                         type: string
 *                         example: "user123"
 *                       notificationType:
 *                         type: string
 *                         enum: [EVENT_UPDATES, PHOTO_PROMPT, INVITATIONS]
 *                         example: "PHOTO_PROMPT"
 *                       enabled:
 *                         type: boolean
 *                         example: true
 *                       createdAtUtc:
 *                         type: string
 *                         format: date-time
 *                       updatedAtUtc:
 *                         type: string
 *                         format: date-time
 *       400:
 *         description: Bad request or user error
 *       401:
 *         description: Unauthorized - invalid or missing token
 */
router.get('/', authenticateToken, NotificationSettingsController.getNotificationSettings);

/**
 * @swagger
 * /api/notification-settings/initialize:
 *   post:
 *     summary: Initialize notification settings for user (all enabled by default)
 *     tags: [Notification Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Successfully initialized notification settings
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 settings:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: "cuid123"
 *                       userId:
 *                         type: string
 *                         example: "user123"
 *                       notificationType:
 *                         type: string
 *                         enum: [EVENT_UPDATES, PHOTO_PROMPT, INVITATIONS]
 *                         example: "PHOTO_PROMPT"
 *                       enabled:
 *                         type: boolean
 *                         example: true
 *                       createdAtUtc:
 *                         type: string
 *                         format: date-time
 *                       updatedAtUtc:
 *                         type: string
 *                         format: date-time
 *       400:
 *         description: Bad request or settings already exist
 *       401:
 *         description: Unauthorized - invalid or missing token
 */
router.post('/initialize', authenticateToken, NotificationSettingsController.initializeNotificationSettings);

/**
 * @swagger
 * /api/notification-settings:
 *   put:
 *     summary: Update notification settings for specific types
 *     tags: [Notification Settings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               settings:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     notificationType:
 *                       type: string
 *                       enum: [EVENT_UPDATES, PHOTO_PROMPT, INVITATIONS]
 *                       example: "PHOTO_PROMPT"
 *                     enabled:
 *                       type: boolean
 *                       example: false
 *           example:
 *             settings:
 *               - notificationType: "PHOTO_PROMPT"
 *                 enabled: false
 *               - notificationType: "INVITATIONS"
 *                 enabled: true
 *     responses:
 *       200:
 *         description: Successfully updated notification settings
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 settings:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: "cuid123"
 *                       userId:
 *                         type: string
 *                         example: "user123"
 *                       notificationType:
 *                         type: string
 *                         enum: [EVENT_UPDATES, PHOTO_PROMPT, INVITATIONS]
 *                         example: "PHOTO_PROMPT"
 *                       enabled:
 *                         type: boolean
 *                         example: false
 *                       createdAtUtc:
 *                         type: string
 *                         format: date-time
 *                       updatedAtUtc:
 *                         type: string
 *                         format: date-time
 *       400:
 *         description: Bad request or validation error
 *       401:
 *         description: Unauthorized - invalid or missing token
 */
router.put('/', authenticateToken, NotificationSettingsController.updateNotificationSettings);

export default router;