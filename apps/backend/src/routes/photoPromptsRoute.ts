import { Router } from 'express';
import { PhotoPromptsController } from '@controllers/photoPromptsController';
import { authenticateToken } from '@middleware/authMiddleware';
import {
	uploadDualCameraPhotos,
	handleUploadError,
} from '@middleware/uploadMiddleware';

const router = Router();

/**
 * @swagger
 * /api/photo-prompts/{eventId}/generate:
 *   post:
 *     summary: Generate and distribute photo prompts for an event
 *     description: |
 *       Generate AI-powered photo prompts for all attendees of an event using a two-step OpenAI process:
 *       1. Distribution Step - Determines optimal prompt distribution and timing based on event details
 *       2. Generation Step - Creates locale-specific prompts (English/Spanish) based on user preferences
 *
 *       Uses state machine with checkpoint caching to optimize retry costs.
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
 *         description: Photo prompts generated and distributed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 createdPromptsCount:
 *                   type: integer
 *                   description: Number of photo prompts created
 *                   example: 15
 *                 createdNotificationsCount:
 *                   type: integer
 *                   description: Number of notifications created for prompts
 *                   example: 15
 *       400:
 *         description: Invalid request or business logic error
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
 *       404:
 *         description: Event not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       409:
 *         description: Prompts already generated for this event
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
 *                   example: "Photo prompts have already been generated for this event"
 */
router.post(
	'/:eventId/generate',
	authenticateToken,
	PhotoPromptsController.generatePrompts,
);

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
router.get(
	'/:eventId',
	authenticateToken,
	PhotoPromptsController.getEventPhotoPrompts,
);

/**
 * @swagger
 * /api/photo-prompts/{promptId}/upload:
 *   post:
 *     summary: Upload dual camera photos for a photo prompt
 *     description: Upload both rear and front camera images linked to a specific photo prompt. Creates or updates an EventPhoto record.
 *     tags: [Photo Prompts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: promptId
 *         required: true
 *         schema:
 *           type: string
 *         description: The photo prompt ID to upload photos for
 *         example: prompt_123456
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               backImage:
 *                 type: string
 *                 format: binary
 *                 description: Rear camera image (required)
 *               frontImage:
 *                 type: string
 *                 format: binary
 *                 description: Front camera image (optional)
 *               caption:
 *                 type: string
 *                 description: Optional caption for the photos
 *                 example: "Amazing sunset moment at the party!"
 *                 maxLength: 500
 *             required:
 *               - backImage
 *     responses:
 *       200:
 *         description: Photos uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 eventPhoto:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: photo_123456
 *                     backImageUrl:
 *                       type: string
 *                       example: "https://res.cloudinary.com/dqa5mlyyr/image/upload/v1234567890/events/evt_123/photos/usr_456/back_camera_1234567890.jpg"
 *                     frontImageUrl:
 *                       type: string
 *                       example: "https://res.cloudinary.com/dqa5mlyyr/image/upload/v1234567890/events/evt_123/photos/usr_456/front_camera_1234567890.jpg"
 *                     thumbnailUrl:
 *                       type: string
 *                       example: "https://res.cloudinary.com/dqa5mlyyr/image/upload/c_fill,h_150,w_150/v1234567890/events/evt_123/photos/usr_456/back_camera_1234567890.jpg"
 *                     caption:
 *                       type: string
 *                       example: "Amazing sunset moment at the party!"
 *                     isDualCamera:
 *                       type: boolean
 *                       example: true
 *                     takenAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2024-07-15T19:30:00.000Z
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2024-07-15T19:31:00.000Z
 *       400:
 *         description: Invalid request - missing files, invalid format, or file too large
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               missingBackImage:
 *                 summary: Missing back camera image
 *                 value:
 *                   success: false
 *                   error: "Back camera image is required"
 *               fileTooLarge:
 *                 summary: File size exceeded
 *                 value:
 *                   success: false
 *                   error: "File size too large. Maximum size is 10MB per image."
 *               invalidFormat:
 *                 summary: Invalid file format
 *                 value:
 *                   success: false
 *                   error: "Only JPEG, PNG, and WebP images are allowed"
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Not authorized to upload photos for this prompt
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Photo prompt not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error - Cloudinary upload failed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
	'/:promptId/upload',
	authenticateToken,
	uploadDualCameraPhotos,
	handleUploadError,
	PhotoPromptsController.uploadPhotos,
);

export default router;
