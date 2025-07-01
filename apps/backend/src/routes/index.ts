import { Router, Request, Response } from 'express';
import { prisma } from '@config/db-client';
import authRoutes from './authRoute';
import photoPromptsRoutes from './photoPromptsRoute';
import eventsRoutes from './eventsRoute';
import invitationsRoutes from './invitationsRoute';

const router = Router();

router.use('/auth', authRoutes);
router.use('/photo-prompts', photoPromptsRoutes);
router.use('/events', eventsRoutes);
router.use('/invitations', invitationsRoutes);

router.get('/health', async (_req: Request, res: Response) => {
	let dbStatus;

	try {
		await prisma.$queryRaw`SELECT 1`;
		dbStatus = 'connected';
	} catch (error) {
		dbStatus = 'error';
	}

	const healthCheck = {
		status: 'ok',
		timestamp: new Date().toISOString(),
		uptime: process.uptime(),
		environment: process.env.CURRENT_ENV ?? 'development',
		version: process.env.npm_package_version ?? '1.0.0',
		database: {
			status: dbStatus,
		},
		memory: {
			used:
				Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 100) / 100,
			total:
				Math.round((process.memoryUsage().heapTotal / 1024 / 1024) * 100) / 100,
		},
	};

	const statusCode = dbStatus === 'connected' ? 200 : 503;
	res.status(statusCode).json(healthCheck);
});

export default router;
