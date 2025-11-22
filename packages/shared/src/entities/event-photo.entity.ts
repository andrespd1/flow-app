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
	takenAtUtc: string;
	timezone: string;
	createdAtUtc: string;
}

// Event photo with associated prompt and user information
export interface EventPhotoWithPromptAndUser {
	id: string;
	frontImageUrl: string | null;
	backImageUrl: string;
	thumbnailUrl: string | null;
	isDualCamera: boolean;
	takenAtUtc: string;
	createdAt: string;
	prompt: {
		id: string;
		perspective: string;
		description: string;
		scheduledAtUtc: string;
		isDualCamera: boolean;
	} | null;
	user: {
		id: string;
		name: string;
		profilePhotoUrl: string | null;
	};
}
