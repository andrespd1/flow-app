// User entity interfaces

export interface UserProfile {
	id: string;
	phoneNumber: string;
	name: string;
	profilePhotoUrl: string | null;
}

export interface UserProfileExtended extends UserProfile {
	language: string | null;
	timezone?: string | null;
	hasCompletedProfile: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface UserBasic {
	id: string;
	name: string;
	profilePhotoUrl: string | null;
}