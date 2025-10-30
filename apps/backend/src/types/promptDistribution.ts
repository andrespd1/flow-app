export interface EventParticipant {
	id: string;
	name: string;
	isCreator: boolean;
}

// Types for PhotoPromptDistribution OpenAI response
export interface EventPhaseTimestamp {
	start: string;
	end: string;
}

export interface EventFlow {
	arrival: EventPhaseTimestamp;
	warming_up: EventPhaseTimestamp;
	momentum: EventPhaseTimestamp;
	peak: EventPhaseTimestamp;
	memorable: EventPhaseTimestamp;
	closing: EventPhaseTimestamp;
}

export interface PromptAssignment {
	perspective: 'INSTIGATOR' | 'OBSERVER' | 'CONNECTOR' | 'CHALLENGER' | 'DOCUMENTARIAN' | 'TIMEKEEPER';
	assignedTo: string[];
	timestamp: string;
	missionType:
		| 'predictor'
		| 'comparer'
		| 'social'
		| 'documentary'
		| 'moment'
		| 'superlative'
		| 'behind'
		| 'dynamic';
	energyLevel: 'low' | 'medium' | 'high';
	shared: boolean;
}

export interface PhotoPromptDistributionResponse {
	totalMissions: number;
	missionsPerUser: number;
	duration: number;
	eventFlow: EventFlow;
	assignments: PromptAssignment[];
}

// Types for PhotoPromptGeneration OpenAI response
export interface PhotoPrompt {
	assignedTo: string[];
	timestamp: string;
	mission: string;
}

export interface PhotoPromptGenerationResponse {
	missions: PhotoPrompt[];
}
