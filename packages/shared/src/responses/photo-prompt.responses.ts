import { BaseResponse } from './base.responses';
import { Perspective, PhotoPromptItem } from '../entities/photo-prompt.entity';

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
