import { Storage } from '@google-cloud/storage';
import sharp from 'sharp';
import logger from './logger';
import type { GCPUploadResult } from '@app-types/upload';

// Initialize GCP Storage
// Support both file-based credentials (local dev) and JSON credentials (production)
const getStorageCredentials = () => {
	if (process.env.GCP_KEY_FILE) {
		return { keyFilename: process.env.GCP_KEY_FILE };
	}
	if (process.env.GCP_SERVICE_ACCOUNT_KEY) {
		return { credentials: JSON.parse(process.env.GCP_SERVICE_ACCOUNT_KEY) };
	}
	return {};
};

const storage = new Storage({
	projectId: process.env.GCP_PROJECT_ID,
	...getStorageCredentials(),
});

// Validate configuration
if (
	!process.env.GCP_PROJECT_ID ||
	!process.env.GCP_PROFILE_PICTURES_BUCKET_NAME ||
	!process.env.GCP_EVENT_PHOTOS_BUCKET_NAME
) {
	logger.error('GCP Storage configuration incomplete - missing environment variables');
	throw new Error('GCP Storage configuration is incomplete');
}

const profilePicturesBucketName = process.env.GCP_PROFILE_PICTURES_BUCKET_NAME;
const eventPhotosBucketName = process.env.GCP_EVENT_PHOTOS_BUCKET_NAME;

logger.info('GCP Storage configured successfully', {
	projectId: process.env.GCP_PROJECT_ID,
	profilePicturesBucket: profilePicturesBucketName,
	eventPhotosBucket: eventPhotosBucketName,
});

// Image resize configurations
export const RESIZE_OPTIONS = {
	profile: {
		width: 400,
		height: 400,
		quality: 90,
	},
	thumbnail: {
		width: 150,
		height: 150,
		quality: 80,
	},
	eventPhoto: {
		quality: 90,
	},
} as const;

// Helper function to resize image
export const resizeImage = async (
	buffer: Buffer,
	options: { width: number; height: number; quality: number },
): Promise<Buffer> => {
	try {
		return await sharp(buffer)
			.rotate() // Auto-rotate based on EXIF orientation
			.resize(options.width, options.height, {
				fit: 'cover',
				position: 'center',
			})
			.jpeg({ quality: options.quality })
			.toBuffer();
	} catch (error: any) {
		logger.error('Error resizing image', { error: error.message });
		throw new Error('Failed to resize image');
	}
};

// Helper function to upload buffer to GCP Storage
export const uploadBufferToGCP = async (
	buffer: Buffer,
	fileName: string,
	bucketName: string,
	folder: string = '',
	metadata?: any,
): Promise<GCPUploadResult> => {
	try {
		const fullPath = folder ? `${folder}/${fileName}` : fileName;
		const bucket = storage.bucket(bucketName);
		const file = bucket.file(fullPath);

		// Upload the buffer as a stream
		const stream = file.createWriteStream({
			metadata: {
				contentType: 'image/jpeg',
				...metadata,
			},
			resumable: false,
		});

		return new Promise((resolve, reject) => {
			stream.on('error', (error) => {
				logger.error('GCP Storage upload failed', { error: error.message });
				reject(error);
			});

			stream.on('finish', async () => {
				try {
					// File is publicly accessible via bucket-level uniform permissions
					const publicUrl = `https://storage.googleapis.com/${bucketName}/${fullPath}`;

					logger.info('GCP Storage upload successful', {
						fileName: fullPath,
						url: publicUrl,
						size: buffer.length,
					});

					resolve({
						publicUrl,
						fileName: fullPath,
						bucket: bucketName,
						size: buffer.length,
					});
				} catch (error: any) {
					logger.error('GCP Storage upload error', { error: error.message });
					reject(error);
				}
			});

			stream.end(buffer);
		});
	} catch (error: any) {
		logger.error('Error uploading to GCP Storage', { error: error.message });
		throw error;
	}
};

// Helper function to upload profile photo with auto-resize
export const uploadProfilePhoto = async (
	buffer: Buffer,
	userId: string,
	fileName: string,
): Promise<{ profileUrl: string; thumbnailUrl: string }> => {
	try {
		const timestamp = Date.now();
		const baseFileName = `${fileName}_${timestamp}`;
		const folder = `profiles/${userId}`;

		// Resize for profile (main image)
		const profileBuffer = await resizeImage(buffer, RESIZE_OPTIONS.profile);
		const profileFileName = `${baseFileName}_profile.jpg`;

		// Resize for thumbnail
		const thumbnailBuffer = await resizeImage(buffer, RESIZE_OPTIONS.thumbnail);
		const thumbnailFileName = `${baseFileName}_thumbnail.jpg`;

		// Upload both versions concurrently
		const [profileResult, thumbnailResult] = await Promise.all([
			uploadBufferToGCP(profileBuffer, profileFileName, profilePicturesBucketName, folder),
			uploadBufferToGCP(thumbnailBuffer, thumbnailFileName, profilePicturesBucketName, folder),
		]);

		return {
			profileUrl: profileResult.publicUrl,
			thumbnailUrl: thumbnailResult.publicUrl,
		};
	} catch (error: any) {
		logger.error('Error uploading profile photo', { error: error.message });
		throw error;
	}
};

// Helper function to fix orientation without resizing
const fixOrientation = async (buffer: Buffer): Promise<Buffer> => {
	try {
		return await sharp(buffer)
			.rotate() // Auto-rotate based on EXIF orientation
			.toBuffer();
	} catch (error: any) {
		logger.error('Error fixing image orientation', { error: error.message });
		throw new Error('Failed to fix image orientation');
	}
};

// Helper function to upload event photo with thumbnail
export const uploadEventPhoto = async (
	buffer: Buffer,
	eventId: string,
	promptId: string,
	userId: string,
	cameraType: 'back_camera' | 'front_camera',
): Promise<{ imageUrl: string; thumbnailUrl: string; fileName: string }> => {
	try {
		const timestamp = Date.now();
		const baseFileName = `${cameraType}_${timestamp}`;
		const folder = `events/${eventId}/prompts/${promptId}/${userId}`;

		// Fix orientation for main image (no resize, keep original quality and dimensions)
		const imageBuffer = await fixOrientation(buffer);
		const imageFileName = `${baseFileName}.jpg`;

		// Resize for thumbnail
		const thumbnailBuffer = await resizeImage(buffer, RESIZE_OPTIONS.thumbnail);
		const thumbnailFileName = `${baseFileName}_thumbnail.jpg`;

		// Upload both versions concurrently
		const [imageResult, thumbnailResult] = await Promise.all([
			uploadBufferToGCP(imageBuffer, imageFileName, eventPhotosBucketName, folder),
			uploadBufferToGCP(thumbnailBuffer, thumbnailFileName, eventPhotosBucketName, folder),
		]);

		return {
			imageUrl: imageResult.publicUrl,
			thumbnailUrl: thumbnailResult.publicUrl,
			fileName: imageResult.fileName,
		};
	} catch (error: any) {
		logger.error('Error uploading event photo', { error: error.message });
		throw error;
	}
};

// Helper function to delete file from GCP Storage
export const deleteFromGCP = async (fileName: string, bucketName: string): Promise<void> => {
	try {
		const bucket = storage.bucket(bucketName);
		await bucket.file(fileName).delete();
		logger.info('GCP Storage file deleted', { fileName, bucket: bucketName });
	} catch (error: any) {
		logger.error('Failed to delete from GCP Storage', {
			fileName,
			bucket: bucketName,
			error: error.message,
		});
		throw error;
	}
};

// Helper function to extract file path from GCP URL
export const extractFilePathFromGCPUrl = (url: string): string | null => {
	const match = new RegExp(/storage\.googleapis\.com\/[^/]+\/(.+)$/).exec(url);
	return match ? match[1] : null;
};

// Helper function to extract bucket name from GCP URL
export const extractBucketNameFromGCPUrl = (url: string): string | null => {
	const match = new RegExp(/storage\.googleapis\.com\/([^/]+)\//).exec(url);
	return match ? match[1] : null;
};
