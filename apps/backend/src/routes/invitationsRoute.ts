import { Router } from 'express';
import { InvitationsController } from '@controllers/invitationsController';
import { authenticateToken } from '@middleware/authMiddleware';

const router = Router();

router.put('/:invitationId/:response', authenticateToken, InvitationsController.respondToInvitation);

export default router;