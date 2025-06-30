import { Router } from 'express';
import { PhotoPromptsController } from '@controllers/photoPromptsController';
import { authenticateToken } from '@middleware/authMiddleware';

const router = Router();

router.post('/:eventId/generate', authenticateToken, PhotoPromptsController.generatePrompts);

export default router;