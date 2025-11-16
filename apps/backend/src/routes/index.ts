import { Router, Request, Response } from 'express';
import { prisma } from '@config/db-client';
import authRoutes from './authRoute';
import usersRoutes from './usersRoute';
import photoPromptsRoutes from './photoPromptsRoute';
import eventsRoutes from './eventsRoute';
import invitationsRoutes from './invitationsRoute';
import eventPhotosRoutes from './eventPhotosRoute';
import pushNotifcationsRoutes from './pushNotificationRoute';
import notificationSettingsRoutes from './notificationSettingsRoutes';
import locationRoutes from './locationRoute';
import waitlistRoutes from './waitlistRoute';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/photo-prompts', photoPromptsRoutes);
router.use('/events', eventsRoutes);
router.use('/invitations', invitationsRoutes);
router.use('/event-photos', eventPhotosRoutes);
router.use('/notifications', pushNotifcationsRoutes);
router.use('/notification-settings', notificationSettingsRoutes);
router.use('/location', locationRoutes);
router.use('/waitlist', waitlistRoutes);

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Health check endpoint
 *     description: Check the health status of the API and database connection
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "ok"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-07-01T12:00:00.000Z"
 *                 uptime:
 *                   type: number
 *                   description: Server uptime in seconds
 *                   example: 3600.5
 *                 environment:
 *                   type: string
 *                   example: "development"
 *                 version:
 *                   type: string
 *                   example: "1.0.0"
 *                 database:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       enum: [connected, error]
 *                       example: "connected"
 *                 memory:
 *                   type: object
 *                   properties:
 *                     used:
 *                       type: number
 *                       description: Used memory in MB
 *                       example: 45.67
 *                     total:
 *                       type: number
 *                       description: Total memory in MB
 *                       example: 512.0
 *       503:
 *         description: Service is unhealthy (database connection failed)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "ok"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                   example: "2024-07-01T12:00:00.000Z"
 *                 database:
 *                   type: object
 *                   properties:
 *                     status:
 *                       type: string
 *                       example: "error"
 */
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
			used: Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 100) / 100,
			total: Math.round((process.memoryUsage().heapTotal / 1024 / 1024) * 100) / 100,
		},
	};

	const statusCode = dbStatus === 'connected' ? 200 : 503;
	res.status(statusCode).json(healthCheck);
});

export default router;
