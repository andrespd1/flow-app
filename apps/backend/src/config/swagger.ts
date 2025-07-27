import swaggerJSDoc from 'swagger-jsdoc';

const options: swaggerJSDoc.Options = {
	definition: {
		openapi: '3.0.0',
		info: {
			title: 'Flow Events API',
			version: '1.0.0',
			description:
				'API for Flow Events application - event management and photo sharing platform',
			contact: {
				name: 'Flow Team',
			},
		},
		servers: [
			{
				url: process.env.API_BASE_URL ?? 'http://localhost:3000',
				description: 'Development server',
			},
		],
		components: {
			securitySchemes: {
				bearerAuth: {
					type: 'http',
					scheme: 'bearer',
					bearerFormat: 'JWT',
					description: 'Enter JWT token obtained from auth endpoints',
				},
			},
			schemas: {
				// Base error response schema
				Error: {
					type: 'object',
					properties: {
						success: {
							type: 'boolean',
							example: false,
						},
						error: {
							type: 'string',
							example: 'Error message',
						},
					},
					required: ['success', 'error'],
				},
				// Base success response schema
				SuccessResponse: {
					type: 'object',
					properties: {
						success: {
							type: 'boolean',
							example: true,
						},
						message: {
							type: 'string',
							example: 'Operation completed successfully',
						},
					},
					required: ['success'],
				},
				// Pagination metadata schema
				Pagination: {
					type: 'object',
					properties: {
						page: {
							type: 'integer',
							example: 1,
						},
						pageSize: {
							type: 'integer',
							example: 10,
						},
						total: {
							type: 'integer',
							example: 50,
						},
						totalPages: {
							type: 'integer',
							example: 5,
						},
						hasNext: {
							type: 'boolean',
							example: true,
						},
						hasPrev: {
							type: 'boolean',
							example: false,
						},
					},
					required: [
						'page',
						'pageSize',
						'total',
						'totalPages',
						'hasNext',
						'hasPrev',
					],
				},
			},
		},
		security: [
			{
				bearerAuth: [],
			},
		],
	},
	apis: ['./src/routes/*.ts', './src/controllers/*.ts'],
};

export const swaggerSpec = swaggerJSDoc(options);

export const swaggerUiOptions = {
	explorer: true,
	customCss: '.swagger-ui .topbar { display: none }',
	customSiteTitle: 'Flow Events API Documentation',
	swaggerOptions: {
		persistAuthorization: true,
		displayRequestDuration: true,
		filter: true,
		tryItOutEnabled: true,
	},
};
