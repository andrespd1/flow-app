import multer from 'multer';
import { Request } from 'express';
import logger from '@config/logger';
import { UPLOAD_ERRORS } from '@constants/messages';

// File filter for image validation
const imageFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
	// Check MIME type
	if (!file.mimetype.startsWith('image/')) {
		logger.warn('File upload rejected - invalid MIME type', {
			filename: file.originalname,
			mimetype: file.mimetype,
		});
		return cb(new Error('Only image files are allowed'));
	}

	// Check specific image formats
	const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
	if (!allowedTypes.includes(file.mimetype)) {
		logger.warn('File upload rejected - unsupported image format', {
			filename: file.originalname,
			mimetype: file.mimetype,
		});
		return cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
	}

	cb(null, true);
};

// Configure multer for dual camera photo upload
const upload = multer({
	storage: multer.memoryStorage(), // Store in memory for direct Cloudinary upload
	limits: {
		fileSize: 10 * 1024 * 1024, // 10MB per file
		files: 2, // Maximum 2 files (front and back camera)
	},
	fileFilter: imageFilter,
});

// Middleware for dual camera photo upload
export const uploadDualCameraPhotos = upload.fields([
	{ name: 'backImage', maxCount: 1 },
	{ name: 'frontImage', maxCount: 1 },
]);

// Configure multer for single profile photo upload
const profileUpload = multer({
	storage: multer.memoryStorage(), // Store in memory for direct GCP upload
	limits: {
		fileSize: 5 * 1024 * 1024, // 5MB per file
		files: 1, // Maximum 1 file
	},
	fileFilter: imageFilter,
});

// Middleware for single profile photo upload
export const uploadProfilePhoto = profileUpload.single('profilePhoto');

// Error handler for multer errors
export const handleUploadError = (error: any, req: Request, res: any, next: any) => {
	if (error instanceof multer.MulterError) {
		logger.error('Multer upload error', {
			code: error.code,
			message: error.message,
			field: error.field,
		});

		switch (error.code) {
			case 'LIMIT_FILE_SIZE':
				return res.status(400).json({
					success: false,
					error: UPLOAD_ERRORS.FILE_TOO_LARGE,
				});
			case 'LIMIT_FILE_COUNT':
				return res.status(400).json({
					success: false,
					error: UPLOAD_ERRORS.TOO_MANY_FILES,
				});
			case 'LIMIT_UNEXPECTED_FILE':
				return res.status(400).json({
					success: false,
					error: UPLOAD_ERRORS.UNEXPECTED_FIELD,
				});
			default:
				return res.status(400).json({
					success: false,
					error: UPLOAD_ERRORS.UPLOAD_ERROR + ': ' + error.message,
				});
		}
	}

	if (error.message.includes('Only image files') || error.message.includes('Only JPEG, PNG')) {
		return res.status(400).json({
			success: false,
			error: error.message,
		});
	}

	// Pass other errors to default error handler
	next(error);
};