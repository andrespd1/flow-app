import { Router } from 'express';
import { PhotoPromptsController } from '@controllers/photoPromptsController';
import { authenticateToken } from '@middleware/authMiddleware';

const router = Router();

/**
 * @swagger
 * /api/photo-prompts/{eventId}/generate:
 *   post:
 *     summary: Generate photo prompts for an event
 *     description: Generate AI-powered photo prompts for all attendees of an event based on event details and user perspectives
 *     tags: [Photo Prompts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *         description: The event ID to generate prompts for
 *         example: evt_123456
 *     responses:
 *       200:
 *         description: Photo prompts generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 prompts:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: prompt_123456
 *                       userId:
 *                         type: string
 *                         example: usr_123456
 *                       perspective:
 *                         type: string
 *                         example: HOST
 *                       promptText:
 *                         type: string
 *                         example: "Capture the moment when everyone is laughing during the toast"
 *                       scheduledAt:
 *                         type: string
 *                         format: date-time
 *                         example: 2024-07-15T19:00:00.000Z
 *                       isDualCamera:
 *                         type: boolean
 *                         example: true
 *                 notifications:
 *                   type: object
 *                   properties:
 *                     created:
 *                       type: integer
 *                       example: 15
 *                     sent:
 *                       type: integer
 *                       example: 12
 *       400:
 *         description: Invalid event ID or event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Not authorized to generate prompts for this event
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/:eventId/generate', authenticateToken, PhotoPromptsController.generatePrompts);

/**
 * @swagger
 * /api/photo-prompts/{eventId}:
 *   get:
 *     summary: Get photo prompts for an event per user
 *     description: Retrieve all photo prompts assigned to the authenticated user for a specific event
 *     tags: [Photo Prompts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *         description: The event ID to get prompts for
 *         example: evt_123456
 *     responses:
 *       200:
 *         description: Photo prompts retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 photoPrompts:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: prompt_123456
 *                       perspective:
 *                         type: string
 *                         example: HOST
 *                       promptText:
 *                         type: string
 *                         example: "Capture the moment when everyone is laughing during the toast"
 *                       scheduledAt:
 *                         type: string
 *                         format: date-time
 *                         example: 2024-07-15T19:00:00.000Z
 *                       isShared:
 *                         type: boolean
 *                         example: false
 *                       sharedWith:
 *                         type: array
 *                         items:
 *                           type: string
 *                         example: []
 *                       isDualCamera:
 *                         type: boolean
 *                         example: true
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: 2024-07-15T18:00:00.000Z
 *       400:
 *         description: Invalid event ID or event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Not authorized to view prompts for this event
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:eventId', authenticateToken, PhotoPromptsController.getEventPhotoPrompts);

export default router;