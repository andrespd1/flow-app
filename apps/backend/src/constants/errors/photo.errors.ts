/**
 * Photo-specific error messages
 */

export const PHOTO_ERRORS = {
	NOT_FOUND: 'No photos found',
	NOT_AUTHORIZED_TO_DELETE: 'Not authorized to delete one or more photos',
	NOT_AUTHORIZED_TO_VIEW: 'Not authorized to view photos for this event',
	CLOUDINARY_DELETE_FAILED: 'Failed to delete photo assets. Please try again.',
	DATABASE_DELETE_FAILED: 'Failed to delete photos from database',
	BACK_IMAGE_REQUIRED: 'Back camera image is required',
	PROMPT_NOT_FOUND: 'Photo prompt not found',
	PROMPT_NOT_AVAILABLE: 'Photo prompt is no longer available',
	NOT_AUTHORIZED_TO_UPLOAD: 'Not authorized to upload photos for this prompt',
	NOT_AUTHORIZED_FOR_EVENT: 'Not authorized to upload photos for this event',
} as const;