/**
 * Generic operation error messages
 */

export const OPERATION_ERRORS = {
	FAILED_TO_CREATE: 'Failed to create',
	FAILED_TO_CREATE_EVENT: 'Failed to create event',
	FAILED_TO_UPDATE: 'Failed to update',
	FAILED_TO_DELETE: 'Failed to delete',
	FAILED_TO_SEND: 'Failed to send',
	FAILED_TO_GET: 'Failed to retrieve',
	FAILED_TO_GET_EVENT_DETAILS: 'Failed to get event details',
	FAILED_TO_GET_USER_EVENTS: 'Failed to get user events',
	FAILED_TO_GET_EVENT_PHOTOS: 'Failed to get event photos',
	FAILED_TO_COMPLETE_PROFILE: 'Failed to complete profile',
	FAILED_TO_GET_USER_INFO: 'Failed to get user information',
	FAILED_TO_UPDATE_PROFILE: 'Failed to update profile',
	INTERNAL_ERROR: 'An internal error occurred',
	INTERNAL_SERVER_ERROR: 'Internal server error',
	RESOURCE_NOT_FOUND: 'Resource not found',
	UNABLE_TO_USE_ENDPOINT: 'Unable to use this endpoint',
} as const;