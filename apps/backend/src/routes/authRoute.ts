import { Router } from 'express';
import { AuthController } from '@controllers/authController';
import { authenticateToken } from '@middleware/authMiddleware';
import { uploadProfilePhoto, handleUploadError } from '@middleware/uploadMiddleware';

const router = Router();

/**
 * @swagger
 * /api/auth/send-otp:
 *   post:
 *     summary: Send OTP for phone verification
 *     description: Send a one-time password to the provided phone number for authentication
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               phoneNumber:
 *                 type: string
 *                 description: Phone number in international format
 *                 example: "+1234567890"
 *               channel:
 *                 type: string
 *                 enum: [sms, call, whatsapp]
 *                 default: sms
 *                 description: Delivery method for the OTP
 *             required:
 *               - phoneNumber
 *     responses:
 *       200:
 *         description: OTP sent successfully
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
 *                   example: "OTP sent successfully"
 *       400:
 *         description: Invalid phone number or request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/send-otp', AuthController.sendOTP);

/**
 * @swagger
 * /api/auth/verify-otp:
 *   post:
 *     summary: Verify OTP and authenticate user
 *     description: Verify the OTP code and return a JWT token for authentication
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               phoneNumber:
 *                 type: string
 *                 description: Phone number used for OTP
 *                 example: "+1234567890"
 *               code:
 *                 type: string
 *                 description: The OTP code received
 *                 example: "123456"
 *             required:
 *               - phoneNumber
 *               - code
 *     responses:
 *       200:
 *         description: OTP verified successfully, user authenticated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 token:
 *                   type: string
 *                   description: JWT token for authentication
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "usr_123456"
 *                     phoneNumber:
 *                       type: string
 *                       example: "+1234567890"
 *                     name:
 *                       type: string
 *                       nullable: true
 *                       example: "John Doe"
 *                     profilePhotoUrl:
 *                       type: string
 *                       nullable: true
 *                       example: "https://example.com/avatar.jpg"
 *                     hasCompletedProfile:
 *                       type: boolean
 *                       example: true
 *       400:
 *         description: Invalid OTP or request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/verify-otp', AuthController.verifyOTP);

/**
 * @swagger
 * /api/auth/complete-profile:
 *   post:
 *     summary: Complete user profile
 *     description: Complete the user's profile with name and profile photo after phone verification
 *     tags: [Authentication]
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
 *                 description: User's full name
 *                 example: "John Doe"
 *               language:
 *                 type: string
 *                 description: User's preferred language code
 *                 example: "en-US"
 *               timezone:
 *                 type: string
 *                 description: User's timezone (IANA format)
 *                 example: "America/New_York"
 *               profilePhoto:
 *                 type: string
 *                 format: binary
 *                 description: Optional profile photo (JPEG, PNG, WebP up to 5MB)
 *             required:
 *               - name
 *               - language
 *     responses:
 *       200:
 *         description: Profile completed successfully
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
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "usr_123456"
 *                     name:
 *                       type: string
 *                       example: "John Doe"
 *                     profilePhotoUrl:
 *                       type: string
 *                       nullable: true
 *                       example: "https://example.com/avatar.jpg"
 *                     language:
 *                       type: string
 *                       nullable: true
 *                       example: "en"
 *       400:
 *         description: Invalid request data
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
router.post(
	'/complete-profile',
	authenticateToken,
	uploadProfilePhoto,
	handleUploadError,
	AuthController.completeProfile,
);

/**
 * @swagger
 * /api/auth/terms-acceptance:
 *   post:
 *     summary: Accept terms and conditions
 *     description: Record user acceptance of terms and conditions with server-generated timestamp
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               termsVersion:
 *                 type: string
 *                 description: Version of terms and conditions being accepted
 *                 example: "v1.2.0"
 *             required:
 *               - termsVersion
 *     responses:
 *       200:
 *         description: Terms accepted successfully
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
 *                   example: "Terms and conditions accepted successfully"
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
 */
router.post(
	'/terms-acceptance',
	authenticateToken,
	AuthController.acceptTerms,
);

/**
 * @swagger
 * /api/auth/update-phone:
 *   post:
 *     summary: Update user's phone number
 *     description: Update the authenticated user's phone number after OTP verification
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               newPhoneNumber:
 *                 type: string
 *                 description: New phone number in international format
 *                 example: "+1234567890"
 *               code:
 *                 type: string
 *                 description: The OTP code received for the new phone number
 *                 example: "123456"
 *             required:
 *               - newPhoneNumber
 *               - code
 *     responses:
 *       200:
 *         description: Phone number updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 token:
 *                   type: string
 *                   description: New JWT token with updated phone number
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: "usr_123456"
 *                     phoneNumber:
 *                       type: string
 *                       example: "+1234567890"
 *                     name:
 *                       type: string
 *                       example: "John Doe"
 *                     profilePhotoUrl:
 *                       type: string
 *                       nullable: true
 *                       example: "https://example.com/avatar.jpg"
 *       400:
 *         description: Invalid request data or OTP verification failed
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
router.post(
	'/update-phone',
	authenticateToken,
	AuthController.updatePhone,
);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Logout user and invalidate token
 *     description: Blacklist the current JWT token to immediately invalidate it across all sessions
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully logged out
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
 *                   example: "Successfully logged out"
 *       400:
 *         description: Invalid request or token already blacklisted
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
 *                   example: "Invalid token"
 *       401:
 *         description: Authentication required or token invalid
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
 *                   example: "User not authenticated"
 *       500:
 *         description: Internal server error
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
 *                   example: "Internal server error"
 */
router.post(
	'/logout',
	authenticateToken,
	AuthController.logout,
);

export default router;
