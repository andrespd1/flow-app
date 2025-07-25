export interface PromptItem {
	timestamp: string;
	prompt: string;
}

export interface Perspective {
	name: string;
	prompts: PromptItem[];
}

export interface PhotoPromptItem {
	id: string;
	perspective: string;
	promptText: string;
	scheduledAt: string;
	isShared: boolean;
	sharedWith: string[];
	isDualCamera: boolean;
	createdAt: string;
}