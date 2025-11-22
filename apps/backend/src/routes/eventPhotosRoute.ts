import { Router } from 'express';
import { EventPhotosController } from '@controllers/eventPhotosController';
import { authenticateToken } from '@middleware/authMiddleware';

const router = Router();

/**
 * @swagger
 * /api/event-photos/event/{eventId}:
 *   get:
 *     summary: Get all photos from an event
 *     description: |
 *       Retrieve all photos from an event with their associated prompts and user information.
 *       Only the event creator or accepted participants can access event photos.
 *     tags: [Event Photos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: eventId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the event to get photos for
 *         example: evt_123456
 *     responses:
 *       200:
 *         description: Event photos retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 photos:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: photo_123456
 *                       frontImageUrl:
 *                         type: string
 *                         nullable: true
 *                         example: "https://res.cloudinary.com/example/front_123.jpg"
 *                       backImageUrl:
 *                         type: string
 *                         example: "https://res.cloudinary.com/example/back_123.jpg"
 *                       thumbnailUrl:
 *                         type: string
 *                         nullable: true
 *                         example: "https://res.cloudinary.com/example/thumb_123.jpg"
 *                       caption:
 *                         type: string
 *                         nullable: true
 *                         example: "Amazing sunset moment!"
 *                       isDualCamera:
 *                         type: boolean
 *                         example: true
 *                       takenAtUtc:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-07-15T19:30:00.000Z"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-07-15T19:31:00.000Z"
 *                       prompt:
 *                         type: object
 *                         nullable: true
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: prompt_123456
 *                           perspective:
 *                             type: string
 *                             example: "HOST"
 *                           promptText:
 *                             type: string
 *                             example: "Capture the moment when everyone is laughing"
 *                           scheduledAtUtc:
 *                             type: string
 *                             format: date-time
 *                             example: "2024-07-15T19:00:00.000Z"
 *                           isDualCamera:
 *                             type: boolean
 *                             example: true
 *                       user:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: usr_123456
 *                           name:
 *                             type: string
 *                             example: "John Doe"
 *                           profilePhotoUrl:
 *                             type: string
 *                             nullable: true
 *                             example: "https://res.cloudinary.com/example/profile_123.jpg"
 *       400:
 *         description: Invalid event ID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Not authorized to view photos for this event
 *       404:
 *         description: Event not found
 *       500:
 *         description: Server error
 */
router.get('/event/:eventId', authenticateToken, EventPhotosController.getEventPhotos);

/**
 * @swagger
 * /api/event-photos/{photoId}:
 *   delete:
 *     summary: Delete a specific event photo
 *     description: |
 *       Delete a specific photo from an event. Only the photo owner or event creator can delete photos.
 *       This performs a hard deletion - the photo is permanently removed from both the database and Cloudinary.
 *     tags: [Event Photos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: photoId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the photo to delete
 *         example: photo_123456
 *     responses:
 *       200:
 *         description: Photo deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Photo deleted successfully"
 *                 deletedCount:
 *                   type: integer
 *                   example: 1
 *       400:
 *         description: Invalid photo ID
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
 *                   example: "Photo ID is required"
 *       401:
 *         description: Authentication required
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
 *                   example: "User authentication required"
 *       403:
 *         description: Not authorized to delete this photo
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
 *                   example: "Not authorized to delete one or more photos"
 *       404:
 *         description: Photo not found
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
 *                   example: "No photos found"
 *       500:
 *         description: Server error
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
 *                   example: "Failed to delete photo"
 */
router.delete('/:photoId', authenticateToken, EventPhotosController.deletePhoto);

export default router;
