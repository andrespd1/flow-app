// User entity interfaces

export interface User {
	id: string;
	phoneNumber: string;
	username: string;
	name: string;
	language: string | null;
	timezone: string | null;
	profilePhotoUrl: string | null;
	isProfileComplete: boolean;
	termsVersion: string | null;
	termsAcceptedAtUtc: string | null;
	hasAcceptedTerms: boolean;
	deletedAtUtc: string | null;
	createdAtUtc: string;
	updatedAtUtc: string;
}
