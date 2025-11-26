import { Router } from 'express';
import { authenticateToken } from '@middleware/authMiddleware';
import { uploadProfilePhoto, handleUploadError } from '@middleware/uploadMiddleware';
import { UsersController } from '@src/controllers/usersController';

const router = Router();

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Get current user information
 *     description: Retrieve detailed information about the currently authenticated user
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 user:
 *                   type: object
 *                   description: User profile information
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/me', authenticateToken, UsersController.getCurrentUser);

/**
 * @swagger
 * /api/users/profile:
 *   put:
 *     summary: Update user profile
 *     description: Update the authenticated user's profile information (name, profile photo, language)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: User's full name (2-50 characters, letters and spaces only)
 *                 example: "John Doe"
 *               profilePhotoUrl:
 *                 type: string
 *                 nullable: true
 *                 description: URL to user's profile photo (use null or empty string to remove)
 *                 example: "https://example.com/avatar.jpg"
 *               language:
 *                 type: string
 *                 nullable: true
 *                 description: User's preferred language code (use null or empty string to remove)
 *                 example: "en"
 *               timezone:
 *                 type: string
 *                 nullable: true
 *                 description: User's timezone (IANA format)
 *                 example: "America/New_York"
 *               profilePhoto:
 *                 type: string
 *                 format: binary
 *                 description: Optional profile photo (JPEG, PNG, WebP up to 5MB)
 *             minProperties: 1
 *             additionalProperties: false
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 user:
 *                   type: object
 *                   description: User profile information
 *       400:
 *         description: Invalid request data or validation error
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
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/profile', authenticateToken, uploadProfilePhoto, handleUploadError, UsersController.updateProfile);

/**
 * @swagger
 * /api/users/search:
 *   get:
 *     summary: Search users by username
 *     description: Search for users by username (case-insensitive partial match). Returns up to N results (default 3, max 50). Automatically excludes the authenticated user from results.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query for username
 *         example: "john"
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 3
 *         description: Maximum number of results to return (default 3, max 50)
 *         example: 5
 *       - in: query
 *         name: excludeUserIds
 *         required: false
 *         schema:
 *           type: string
 *         description: Comma-separated list of user IDs to exclude from results (current user is always excluded)
 *         example: "usr_123,usr_456"
 *     responses:
 *       200:
 *         description: Search completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: "usr_123456"
 *                       name:
 *                         type: string
 *                         example: "John Doe"
 *                       username:
 *                         type: string
 *                         example: "johndoe"
 *                       profilePhotoUrl:
 *                         type: string
 *                         nullable: true
 *                         example: "https://example.com/photo.jpg"
 *       400:
 *         description: Missing or invalid query parameter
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
 */
router.get('/search', authenticateToken, UsersController.searchUsers);

/**
 * @swagger
 * /api/users/account:
 *   delete:
 *     summary: Delete user account (soft delete)
 *     description: Soft delete the authenticated user's account. This sets a deletion timestamp and blocks further access, but preserves data for compliance/recovery.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Account deleted successfully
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
 *                   example: "Account deleted successfully"
 *       400:
 *         description: Account already deleted or other validation error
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
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete('/account', authenticateToken, UsersController.deleteAccount);

export default router;
