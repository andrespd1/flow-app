import 'dotenv/config';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import logger from '@config/logger';
import { connectDbWithRetry } from '@config/db-client';
import { setupMiddleware, setupErrorHandling } from '@middleware/index';
import { setupGracefulShutdown } from '@utilities';
import { swaggerSpec, swaggerUiOptions } from '@config/swagger';
import { cronJobService } from '@services/cronJobService';
import routes from '@src/routes';
import shortLinksRoute from '@src/routes/shortLinksRoute';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.set('trust proxy', 'uniquelocal');

setupMiddleware(app);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Swagger documentation
if (process.env.CURRENT_ENV === 'development') {
	app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));
}

// Short links rout
app.use('/r', shortLinksRoute);

// API routes
app.use('/api', routes);

setupErrorHandling(app);

const startServer = async () => {
	try {
		await connectDbWithRetry();

		// Initialize cron jobs
		await cronJobService.initializeCronJobs();
		logger.info('Cron jobs initialized successfully');

		const server = app.listen(PORT, () => {
			logger.info(`Server running on port ${PORT}`);
		});

		// Setup graceful shutdown with cron job cleanup
		setupGracefulShutdown(server, () => {
			logger.info('Stopping cron jobs during graceful shutdown...');
			cronJobService.stopAllJobs();
		});
	} catch (error) {
		logger.error('Failed to start server:', error);
		process.exit(1);
	}
};

startServer();
