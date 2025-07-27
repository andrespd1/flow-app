import type { PromptResponse } from '@flow/shared/entities';

export interface EventParticipant {
	id: string;
	name: string;
	isCreator: boolean;
}

export interface PromptDistribution {
	userId: string;
	perspective: string;
	prompts: PromptResponse[];
}
