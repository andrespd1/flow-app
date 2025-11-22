import { BaseResponse } from './base.responses';
import { EventPhoto, EventPhotoWithPromptAndUser } from '../entities/';

export interface UploadPhotoResponse extends BaseResponse {
	eventPhoto?: Pick<
		EventPhoto,
		| 'id'
		| 'backImageUrl'
		| 'frontImageUrl'
		| 'backThumbnailUrl'
		| 'frontThumbnailUrl'
		| 'isDualCamera'
		| 'takenAtUtc'
		| 'timezone'
		| 'createdAtUtc'
	>;
}

//TODO: Check this endpoint later if it is still valid
export interface GetEventPhotosResponse extends BaseResponse {
	photos?: EventPhotoWithPromptAndUser[];
}
