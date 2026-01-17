// Types for Cloudinary upload functionality

export interface CloudinaryUploadResult {
	public_id: string;
	secure_url: string;
	width: number;
	height: number;
	format: string;
	resource_type: string;
	bytes: number;
	url: string;
	folder?: string;
	eager?: Array<{
		transformation: string;
		width: number;
		height: number;
		crop: string;
		secure_url: string;
		url: string;
	}>;
}

export interface PhotoUploadFiles {
	backImage: Express.Multer.File;
	frontImage?: Express.Multer.File;
}

export interface PhotoUploadRequest {
	caption?: string;
}

export interface PhotoUploadResult {
	backImageUrl: string;
	frontImageUrl?: string;
	thumbnailUrl?: string;
	backImageFileName?: string;
	frontImageFileName?: string;
}

// Types for GCP Storage upload functionality
export interface GCPUploadResult {
	publicUrl: string;
	fileName: string;
	bucket: string;
	size: number;
}

export interface ProfilePhotoUploadFiles {
	profilePhoto: Express.Multer.File;
}