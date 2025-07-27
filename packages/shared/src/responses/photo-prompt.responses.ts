import { BaseResponse } from './base.responses';
import { Perspective, PhotoPrompt } from '../entities/';

export interface GeneratePromptsResponse extends BaseResponse {
	perspectives?: Perspective[];
}

export interface DistributePromptsResponse extends BaseResponse {
	createdPromptsCount: number;
	createdNotificationsCount: number;
}

export interface GetEventPhotoPromptsResponse extends BaseResponse {
	photoPrompts?: Pick<
		PhotoPrompt,
		| 'id'
		| 'perspective'
		| 'description'
		| 'scheduledAt'
		| 'timezone'
		| 'isShared'
		| 'sharedWith'
		| 'isDualCamera'
		| 'createdAtUtc'
	>[];
}
