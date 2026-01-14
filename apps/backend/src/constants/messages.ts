/**
 * Centralized message system - Main export file
 * This prevents duplicate strings and ensures consistency across the API
 * 
 * All messages are now organized into domain-specific modules:
 * - errors/: Domain-specific error messages
 * - responses/: API success response messages  
 * - validation/: Input validation messages
 */

// Re-export all error messages
export {
	AUTH_ERRORS,
	EVENT_ERRORS,
	USER_ERRORS,
	INVITATION_ERRORS,
	PHOTO_ERRORS,
	UPLOAD_ERRORS,
	NOTIFICATION_ERRORS,
	PROMPT_ERRORS,
	OPERATION_ERRORS,
	LOCATION_ERRORS,
	WAITLIST_ERRORS,
	SHORT_LINK_ERRORS,
} from './errors';

// Re-export response messages
export {
	SUCCESS_MESSAGES,
} from './responses';

// Re-export validation messages
export {
	VALIDATION_ERRORS,
} from './validation';