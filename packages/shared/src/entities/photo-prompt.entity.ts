// Base PhotoPrompt entity matching Prisma schema
export interface PhotoPrompt {
	id: string;
	eventId: string;
	userId: string;
	perspective: string;
	description: string;
	scheduledAt: string;
	timezone: string;
	isShared: boolean;
	sharedWith: string[];
	isDualCamera: boolean;
	deletedAtUtc: string | null;
	createdAtUtc: string;
}

export interface PromptResponse {
	timestamp: string;
	prompt: string;
}

export interface Perspective {
	name: string;
	prompts: PromptResponse[];
}