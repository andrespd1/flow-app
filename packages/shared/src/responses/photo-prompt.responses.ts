import { BaseResponse } from './base.responses';
import { PhotoPrompt } from '../entities/';

export interface GenerateAndDistributePromptsResponse extends BaseResponse {
	createdPromptsCount?: number;
	createdNotificationsCount?: number;
}

export interface GetEventPhotoPromptsResponse extends BaseResponse {
	photoPrompts?: Pick<
		PhotoPrompt,
		| 'id'
		| 'perspective'
		| 'description'
		| 'scheduledAtUtc'
		| 'timezone'
		| 'isShared'
		| 'sharedWith'
		| 'isDualCamera'
		| 'createdAtUtc'
	>[];
}
