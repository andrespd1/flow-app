// Base EventPhoto entity matching Prisma schema
export interface EventPhoto {
	id: string;
	eventId: string;
	userId: string;
	photoPromptId: string | null;
	frontImageUrl: string | null;
	backImageUrl: string;
	frontThumbnailUrl: string | null;
	backThumbnailUrl: string;
	isDualCamera: boolean;
	isDeleted: boolean;
	takenAt: string;
	timezone: string;
	createdAtUtc: string;
}

// Base event photo item
export interface EventPhotoItem {
	id: string;
	backImageUrl: string;
	frontImageUrl?: string;
	thumbnailUrl?: string;
	isDualCamera: boolean;
	takenAt: string;
	createdAt: string;
}

// Event photo with associated prompt and user information
export interface EventPhotoWithPromptAndUser {
	id: string;
	frontImageUrl: string | null;
	backImageUrl: string;
	thumbnailUrl: string | null;
	isDualCamera: boolean;
	takenAt: string;
	createdAt: string;
	prompt: {
		id: string;
		perspective: string;
		description: string;
		scheduledAt: string;
		isDualCamera: boolean;
	} | null;
	user: {
		id: string;
		name: string;
		profilePhotoUrl: string | null;
	};
}

