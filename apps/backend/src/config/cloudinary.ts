import { v2 as cloudinary } from 'cloudinary';
import logger from './logger';
import type { CloudinaryUploadResult } from '@app-types/upload';

// Configure Cloudinary with environment variables
cloudinary.config({
	cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
	api_key: process.env.CLOUDINARY_API_KEY,
	api_secret: process.env.CLOUDINARY_API_SECRET_KEY,
});

// Validate configuration
if (
	!process.env.CLOUDINARY_CLOUD_NAME ||
	!process.env.CLOUDINARY_API_KEY ||
	!process.env.CLOUDINARY_API_SECRET_KEY
) {
	logger.error(
		'Cloudinary configuration incomplete - missing environment variables',
	);
	throw new Error('Cloudinary configuration is incomplete');
}

logger.info('Cloudinary configured successfully', {
	cloudName: process.env.CLOUDINARY_CLOUD_NAME,
});

// Upload options for event photos
const getEventPhotoUploadOptions = (eventId: string, userId: string) => ({
	folder: `events/${eventId}/photos/${userId}`,
	use_filename: false,
	unique_filename: true,
	overwrite: false,
	resource_type: 'image' as const,
	allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
	transformation: [
		{
			quality: 'auto:good',
			fetch_format: 'auto',
		},
	],
	eager: [
		{
			width: 150,
			height: 150,
			crop: 'fill',
			gravity: 'auto',
			quality: 'auto:good',
			fetch_format: 'auto',
		},
	],
	eager_async: false, // Generate thumbnails synchronously
});

// Helper function to upload buffer to Cloudinary
export const uploadBufferToCloudinary = (
	buffer: Buffer,
	options: any,
): Promise<CloudinaryUploadResult> => {
	return new Promise((resolve, reject) => {
		cloudinary.uploader
			.upload_stream(options, (error, result) => {
				if (error) {
					logger.error('Cloudinary upload failed', { error: error.message });
					reject(error as Error);
				} else if (result) {
					logger.info('Cloudinary upload successful', {
						publicId: result.public_id,
						url: result.secure_url,
						bytes: result.bytes,
					});
					resolve(result as CloudinaryUploadResult);
				} else {
					reject(new Error('Cloudinary upload failed - no result'));
				}
			})
			.end(buffer);
	});
};

// Helper function to upload event photo
export const uploadEventPhoto = async (
	buffer: Buffer,
	eventId: string,
	userId: string,
	filename: string,
): Promise<CloudinaryUploadResult> => {
	const options = {
		...getEventPhotoUploadOptions(eventId, userId),
		public_id: `${filename}_${Date.now()}`,
	};

	return uploadBufferToCloudinary(buffer, options);
};

// Helper function to delete image from Cloudinary
export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
	try {
		const result = await cloudinary.uploader.destroy(publicId);
		logger.info('Cloudinary image deleted', { publicId, result });
	} catch (error: any) {
		logger.error('Failed to delete from Cloudinary', {
			publicId,
			error: error.message,
		});
		throw error;
	}
};
