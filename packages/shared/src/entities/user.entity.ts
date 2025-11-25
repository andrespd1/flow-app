// User entity interfaces

export interface User {
	id: string;
	phoneNumber: string;
	username: string;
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
