// Base PhotoPrompt entity matching Prisma schema
export interface PhotoPrompt {
	id: string;
	eventId: string;
	userId: string;
	perspective: string;
	description: string;
	scheduledAtUtc: string;
	timezone: string;
	isShared: boolean;
	sharedWith: string[];
	isDualCamera: boolean;
	deletedAtUtc: string | null;
	createdAtUtc: string;
}
