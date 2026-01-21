// Base EventPhoto entity matching Prisma schema
export interface EventPhoto {
	id: string;
	eventId: string;
	userId: string;
	photoPromptInstanceId: string | null;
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
		scheduledAtUtc: string;
	} | null;
	user: {
		id: string;
		name: string;
		profilePhotoUrl: string | null;
	};
}
