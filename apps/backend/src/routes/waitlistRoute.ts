import { Router } from 'express';
import { WaitlistController } from '@controllers/waitlistController';

const router = Router();

/**
 * @swagger
 * /api/waitlist:
 *   post:
 *     summary: Join the waitlist
 *     description: Register an email address to the waitlist for beta access notifications
 *     tags: [Waitlist]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Email address to register for the waitlist
 *                 example: "user@example.com"
 *               source:
 *                 type: string
 *                 description: Optional source tracking (e.g., landing_page, referral)
 *                 example: "landing_page"
 *             required:
 *               - email
 *     responses:
 *       200:
 *         description: Successfully joined the waitlist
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
 *                   example: "Successfully joined the waitlist"
 *       400:
 *         description: Invalid email or email already exists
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
 *                   example: "Invalid email format"
 */
router.post('/', WaitlistController.joinWaitlist);

export default router;
