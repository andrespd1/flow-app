// User entity interfaces

export interface User {
	id: string;
	phoneNumber: string;
	name: string;
	language: string | null;
	timezone: string | null;
	profilePhotoUrl: string | null;
	termsVersion: string | null;
	termsAcceptedAtUtc: string | null;
	deletedAtUtc: string | null;
	createdAtUtc: string;
	updatedAtUtc: string;
}

export interface UserProfile {
	id: string;
	phoneNumber: string;
	name: string;
	profilePhotoUrl: string | null;
}

export interface UserProfileExtended extends UserProfile {
	language: string | null;
	timezone: string | null;
}

export interface UserBasic {
	id: string;
	name: string;
	profilePhotoUrl: string | null;
}
