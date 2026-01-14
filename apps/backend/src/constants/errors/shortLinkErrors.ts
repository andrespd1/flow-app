/**
 * Short link error messages
 */

export const SHORT_LINK_ERRORS = {
	NOT_FOUND: 'Short link not found',
	SLUG_ALREADY_EXISTS: 'Slug already exists',
	INVALID_DESTINATION_URL: 'Invalid destination URL',
	FAILED_TO_REDIRECT: 'Failed to redirect',
	FAILED_TO_TRACK_EVENT: 'Failed to track event',
	FAILED_TO_GET_ANALYTICS: 'Failed to get analytics',
} as const;
