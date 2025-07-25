// Base event photo item
export interface EventPhotoItem {
	id: string;
	backImageUrl: string;
	frontImageUrl?: string;
	thumbnailUrl?: string;
	caption?: string;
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
	caption: string | null;
	isDualCamera: boolean;
	takenAt: string;
	createdAt: string;
	prompt: {
		id: string;
		perspective: string;
		promptText: string;
		scheduledAt: string;
		isDualCamera: boolean;
	} | null;
	user: {
		id: string;
		name: string;
		profilePhotoUrl: string | null;
	};
}

