/**
 * File upload error messages
 */

export const UPLOAD_ERRORS = {
	FILE_TOO_LARGE: 'File size too large. Maximum size is 10MB per image.',
	TOO_MANY_FILES: 'Too many files. Maximum is 2 images (front and back camera).',
	UNEXPECTED_FIELD: 'Unexpected file field. Use "backImage" and "frontImage" fields.',
	UPLOAD_ERROR: 'File upload error',
} as const;