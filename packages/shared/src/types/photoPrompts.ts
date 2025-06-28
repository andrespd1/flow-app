export interface GeneratePromptsRequest {
	promptId: string;
	variables: {
		title: string;
		eventType: string;
		location: string;
		startDate: string;
		endDate: string;
		duration: string;
		description: string; // Can be empty string but must be present
		language: string;
		country: string;
	};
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