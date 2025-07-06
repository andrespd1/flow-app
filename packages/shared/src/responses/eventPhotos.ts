import { BaseResponse } from './base';
import { EventPhotoItem, EventPhotoWithPromptAndUser } from '../entities/eventPhoto';

export interface UploadPhotoResponse extends BaseResponse {
	eventPhoto?: EventPhotoItem;
}

export interface GetEventPhotosResponse extends BaseResponse {
	photos?: EventPhotoWithPromptAndUser[];
}