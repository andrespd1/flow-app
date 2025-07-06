import multer from 'multer';
import { Request } from 'express';
import logger from '@config/logger';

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
					error: 'File size too large. Maximum size is 10MB per image.',
				});
			case 'LIMIT_FILE_COUNT':
				return res.status(400).json({
					success: false,
					error: 'Too many files. Maximum is 2 images (front and back camera).',
				});
			case 'LIMIT_UNEXPECTED_FILE':
				return res.status(400).json({
					success: false,
					error: 'Unexpected file field. Use "backImage" and "frontImage" fields.',
				});
			default:
				return res.status(400).json({
					success: false,
					error: 'File upload error: ' + error.message,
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