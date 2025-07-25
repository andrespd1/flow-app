import { BaseResponse } from './base.responses';
import {
	EventPhotoItem,
	EventPhotoWithPromptAndUser,
} from '../entities/event-photo.entity';

export interface UploadPhotoResponse extends BaseResponse {
	eventPhoto?: EventPhotoItem;
}

export interface GetEventPhotosResponse extends BaseResponse {
	photos?: EventPhotoWithPromptAndUser[];
}
