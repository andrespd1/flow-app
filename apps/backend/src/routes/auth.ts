import { Router } from 'express';
import { AuthController } from '@controllers/authController';
import { authenticateToken } from '@middleware/authMiddleware';

const router = Router();

router.post('/send-otp', AuthController.sendOTP);
router.post('/verify-otp', AuthController.verifyOTP);
router.post('/complete-profile', authenticateToken, AuthController.completeProfile);

export default router;
