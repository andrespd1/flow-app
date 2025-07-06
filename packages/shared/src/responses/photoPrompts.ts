import { BaseResponse } from './base';
import { Perspective, PhotoPromptItem } from '../entities/photoPrompt';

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

export interface GetEventPhotoPromptsResponse extends BaseResponse {
	photoPrompts?: PhotoPromptItem[];
}