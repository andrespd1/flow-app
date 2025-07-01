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
				EventListItem: {
					type: 'object',
					properties: {
						id: {
							type: 'string',
							example: 'evt_123456',
						},
						title: {
							type: 'string',
							example: 'Birthday Party',
						},
						description: {
							type: 'string',
							nullable: true,
							example: 'Come celebrate with us!',
						},
						startDate: {
							type: 'string',
							format: 'date-time',
							example: '2024-07-15T18:00:00.000Z',
						},
						endDate: {
							type: 'string',
							format: 'date-time',
							nullable: true,
							example: '2024-07-15T22:00:00.000Z',
						},
						locationName: {
							type: 'string',
							nullable: true,
							example: 'Central Park',
						},
						country: {
							type: 'string',
							nullable: true,
							example: 'US',
						},
						coverPhotoUrl: {
							type: 'string',
							nullable: true,
							example: 'https://example.com/photo.jpg',
						},
						visibility: {
							type: 'string',
							enum: ['PRIVATE', 'FRIENDS', 'PUBLIC'],
							example: 'FRIENDS',
						},
						status: {
							type: 'string',
							enum: ['DRAFT', 'UPCOMING', 'ACTIVE', 'COMPLETED', 'CANCELLED'],
							example: 'UPCOMING',
						},
						creatorId: {
							type: 'string',
							example: 'usr_123456',
						},
					},
					required: [
						'id',
						'title',
						'startDate',
						'visibility',
						'status',
						'creatorId',
					],
				},
				InvitationListItem: {
					type: 'object',
					properties: {
						id: {
							type: 'string',
							example: 'inv_123456',
						},
						status: {
							type: 'string',
							enum: ['PENDING', 'ACCEPTED', 'DECLINED'],
							example: 'PENDING',
						},
						respondedAt: {
							type: 'string',
							format: 'date-time',
							nullable: true,
							example: '2024-07-01T10:30:00.000Z',
						},
						createdAt: {
							type: 'string',
							format: 'date-time',
							example: '2024-07-01T09:00:00.000Z',
						},
						inviter: {
							type: 'object',
							properties: {
								name: {
									type: 'string',
									example: 'John Doe',
								},
								profilePhotoUrl: {
									type: 'string',
									nullable: true,
									example: 'https://example.com/avatar.jpg',
								},
							},
							required: ['name'],
						},
						event: {
							type: 'object',
							properties: {
								id: {
									type: 'string',
									example: 'evt_123456',
								},
								title: {
									type: 'string',
									example: 'Birthday Party',
								},
								startDate: {
									type: 'string',
									format: 'date-time',
									example: '2024-07-15T18:00:00.000Z',
								},
								locationName: {
									type: 'string',
									nullable: true,
									example: 'Central Park',
								},
								coverPhotoUrl: {
									type: 'string',
									nullable: true,
									example: 'https://example.com/photo.jpg',
								},
							},
							required: ['id', 'title', 'startDate'],
						},
					},
					required: ['id', 'status', 'createdAt', 'inviter', 'event'],
				},
				AttendingEventItem: {
					type: 'object',
					properties: {
						id: {
							type: 'string',
							example: 'evt_123456',
						},
						title: {
							type: 'string',
							example: 'Birthday Party',
						},
						description: {
							type: 'string',
							nullable: true,
							example: 'Come celebrate with us!',
						},
						startDate: {
							type: 'string',
							format: 'date-time',
							example: '2024-07-15T18:00:00.000Z',
						},
						endDate: {
							type: 'string',
							format: 'date-time',
							nullable: true,
							example: '2024-07-15T22:00:00.000Z',
						},
						locationName: {
							type: 'string',
							nullable: true,
							example: 'Central Park',
						},
						country: {
							type: 'string',
							nullable: true,
							example: 'US',
						},
						coverPhotoUrl: {
							type: 'string',
							nullable: true,
							example: 'https://example.com/photo.jpg',
						},
						status: {
							type: 'string',
							enum: ['DRAFT', 'UPCOMING', 'ACTIVE', 'COMPLETED', 'CANCELLED'],
							example: 'UPCOMING',
						},
						host: {
							type: 'object',
							properties: {
								name: {
									type: 'string',
									example: 'Jane Smith',
								},
								profilePhotoUrl: {
									type: 'string',
									nullable: true,
									example: 'https://example.com/avatar.jpg',
								},
							},
							required: ['name'],
						},
						attendanceInfo: {
							type: 'object',
							properties: {
								acceptedAt: {
									type: 'string',
									format: 'date-time',
									example: '2024-07-01T10:30:00.000Z',
								},
								totalAttendees: {
									type: 'integer',
									example: 15,
								},
							},
							required: ['acceptedAt', 'totalAttendees'],
						},
					},
					required: [
						'id',
						'title',
						'startDate',
						'status',
						'host',
						'attendanceInfo',
					],
				},
				User: {
					type: 'object',
					properties: {
						id: {
							type: 'string',
							example: 'usr_123456',
						},
						phoneNumber: {
							type: 'string',
							example: '+1234567890',
						},
						name: {
							type: 'string',
							example: 'John Doe',
						},
						profilePhotoUrl: {
							type: 'string',
							nullable: true,
							example: 'https://example.com/avatar.jpg',
						},
						language: {
							type: 'string',
							nullable: true,
							example: 'en',
						},
						hasCompletedProfile: {
							type: 'boolean',
							description: 'Whether the user has completed their profile setup',
							example: true,
						},
						isDeleted: {
							type: 'boolean',
							description: 'Whether the user account has been soft deleted',
							example: false,
						},
						createdAt: {
							type: 'string',
							format: 'date-time',
							example: '2024-07-01T09:00:00.000Z',
						},
						updatedAt: {
							type: 'string',
							format: 'date-time',
							example: '2024-07-01T09:00:00.000Z',
						},
					},
					required: ['id', 'phoneNumber', 'name', 'hasCompletedProfile', 'isDeleted', 'createdAt', 'updatedAt'],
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
