import { Router } from 'express';
import { EventsController } from '@controllers/eventsController';
import { authenticateToken } from '@middleware/authMiddleware';

const router = Router();

router.post('/create', authenticateToken, EventsController.createEvent);
router.get('/my-events', authenticateToken, EventsController.getUserEvents);
router.get('/my-invitations', authenticateToken, EventsController.getUserInvitations);
router.post('/:eventId/invite', authenticateToken, EventsController.sendInvitations);
router.get('/:eventId', authenticateToken, EventsController.getEvent);

export default router;