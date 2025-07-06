import { BaseResponse } from './responses';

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

export interface GetEventPhotoPromptsResponse extends BaseResponse {
	photoPrompts?: PhotoPromptItem[];
}

export interface EventPhotoItem {
	id: string;
	backImageUrl: string;
	frontImageUrl?: string;
	thumbnailUrl?: string;
	caption?: string;
	isDualCamera: boolean;
	takenAt: string;
	createdAt: string;
}

export interface UploadPhotoResponse extends BaseResponse {
	eventPhoto?: EventPhotoItem;
}
