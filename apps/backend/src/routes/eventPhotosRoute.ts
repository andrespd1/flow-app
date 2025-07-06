import { Router } from 'express';
import { EventPhotosController } from '@controllers/eventPhotosController';
import { authenticateToken } from '@middleware/authMiddleware';

const router = Router();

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