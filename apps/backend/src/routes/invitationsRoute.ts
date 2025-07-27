import { Router } from 'express';
import { InvitationsController } from '@controllers/invitationsController';
import { authenticateToken } from '@middleware/authMiddleware';

const router = Router();

/**
 * @swagger
 * /api/invitations/send:
 *   post:
 *     summary: Send invitations to an event
 *     description: Send invitations to registered users and/or phone numbers for a specific event. Only the event creator can send invitations.
 *     tags: [Invitations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               eventId:
 *                 type: string
 *                 description: The event ID to send invitations for
 *                 example: evt_123456
 *               userIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of registered user IDs to invite
 *                 example: ["usr_123456", "usr_789012"]
 *               phoneNumbers:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of phone numbers to invite (will create users if not registered)
 *                 example: ["+1234567890", "+0987654321"]
 *             required:
 *               - eventId
 *     responses:
 *       200:
 *         description: Invitations sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 results:
 *                   type: object
 *                   properties:
 *                     registeredUsers:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           example: 2
 *                         successful:
 *                           type: integer
 *                           example: 2
 *                         failed:
 *                           type: integer
 *                           example: 0
 *                         details:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               userId:
 *                                 type: string
 *                                 example: usr_123456
 *                               success:
 *                                 type: boolean
 *                                 example: true
 *                               error:
 *                                 type: string
 *                                 nullable: true
 *                                 example: null
 *                     phoneNumbers:
 *                       type: object
 *                       properties:
 *                         total:
 *                           type: integer
 *                           example: 1
 *                         successful:
 *                           type: integer
 *                           example: 1
 *                         failed:
 *                           type: integer
 *                           example: 0
 *                         details:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               phoneNumber:
 *                                 type: string
 *                                 example: "+1234567890"
 *                               success:
 *                                 type: boolean
 *                                 example: true
 *                               error:
 *                                 type: string
 *                                 nullable: true
 *                                 example: null
 *                               userCreated:
 *                                 type: boolean
 *                                 example: true
 *                               isRegisteredUser:
 *                                 type: boolean
 *                                 example: false
 *       400:
 *         description: Invalid request data, event not found, or business rule violation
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
 *                   example: Only the event creator can send invitations
 *       401:
 *         description: Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Not authorized to send invitations for this event
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post(
  '/send',
  authenticateToken,
  InvitationsController.sendInvitations,
);

/**
 * @swagger
 * /api/invitations:
 *   get:
 *     summary: Get user's invitations
 *     description: Retrieve a paginated list of invitations for the authenticated user, with optional filtering
 *     tags: [Invitations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, ACCEPTED, DECLINED]
 *         description: Filter by invitation status
 *       - in: query
 *         name: include_past
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Include invitations for past events
 *     responses:
 *       200:
 *         description: Invitations retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 invitations:
 *                   type: array
 *                   items:
 *                     type: object
 *                     description: Invitation details with event and inviter information
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       400:
 *         description: Invalid request parameters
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
router.get('/', authenticateToken, InvitationsController.getInvitations);

/**
 * @swagger
 * /api/invitations/{invitationId}/{response}:
 *   put:
 *     summary: Respond to an invitation
 *     description: Accept or decline an invitation to an event
 *     tags: [Invitations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: invitationId
 *         required: true
 *         schema:
 *           type: string
 *         description: The invitation ID
 *         example: inv_123456
 *       - in: path
 *         name: response
 *         required: true
 *         schema:
 *           type: string
 *           enum: [accept, decline]
 *         description: The response to the invitation
 *         example: accept
 *     responses:
 *       200:
 *         description: Invitation response recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 invitation:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: inv_123456
 *                     status:
 *                       type: string
 *                       enum: [ACCEPTED, DECLINED]
 *                       example: ACCEPTED
 *                     respondedAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2024-07-01T10:30:00.000Z
 *       400:
 *         description: Invalid request or invitation already responded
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
router.put('/:invitationId/:response', authenticateToken, InvitationsController.respondToInvitation);

export default router;