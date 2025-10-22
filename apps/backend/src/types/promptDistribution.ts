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

// Types for PhotoPromptDistribution OpenAI response
export interface EventPhaseTimestamp {
	start: string;
	end: string;
}

export interface EventPhases {
	arrival: EventPhaseTimestamp;
	building: EventPhaseTimestamp;
	peak: EventPhaseTimestamp;
	winddown: EventPhaseTimestamp;
}

export interface PromptAssignment {
	perspective: string;
	assignedTo: string[];
	timestamp: string;
	timingContext: string;
}

export interface PhotoPromptDistributionResponse {
	totalPrompts: number;
	promptsPerUser: number;
	duration: number;
	eventPhase: EventPhases;
	assignments: PromptAssignment[];
}

// Types for PhotoPromptGeneration OpenAI response
export interface PhotoPrompt {
	perspective: string;
	assignedTo: string[];
	timestamp: string;
	prompt: string;
}

export interface PhotoPromptGenerationResponse {
	prompts: PhotoPrompt[];
}
