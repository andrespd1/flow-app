import express from 'express';
import swaggerUi from 'swagger-ui-express';
import logger from '@config/logger';
import { connectDbWithRetry } from '@config/db-client';
import { setupMiddleware, setupErrorHandling } from '@middleware/index';
import { setupGracefulShutdown } from '@utilities';
import { swaggerSpec, swaggerUiOptions } from '@config/swagger';
import routes from '@src/routes';

const app = express();
const PORT = process.env.PORT ?? 3000;

setupMiddleware(app);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

// API routes
app.use('/api', routes);

setupErrorHandling(app);

const startServer = async () => {
	try {
		await connectDbWithRetry();

		const server = app.listen(PORT, () => {
			logger.info(`Server running on port ${PORT}`);
		});

		setupGracefulShutdown(server);
	} catch (error) {
		logger.error('Failed to start server:', error);
		process.exit(1);
	}
};

startServer();
