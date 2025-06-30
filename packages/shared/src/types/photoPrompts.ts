export interface GeneratePromptsRequest {
	eventId: string;
}

export interface PromptItem {
	timestamp: string;
	prompt: string;
}

export interface Perspective {
	name: string;
	prompts: PromptItem[];
}

export interface GeneratePromptsResponse {
	success: boolean;
	perspectives?: Perspective[];
	error?: string;
}

export interface DistributePromptsResponse {
	success: boolean;
	createdPromptsCount: number;
	createdNotificationsCount: number;
	error?: string;
}
