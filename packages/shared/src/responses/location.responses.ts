import { BaseResponse } from './base.responses';

export interface LocationSuggestion {
	placeId: string | null;
	name: string;
	details: string | null;
	matches: Array<{
		startOffset: number;
		endOffset: number;
	}> | null;
	type: 'place' | 'query';
}

export interface LocationAutocompleteResponse extends BaseResponse {
	suggestions?: LocationSuggestion[];
}

export interface PlaceDetailsResponse extends BaseResponse {
	id?: string;
	displayName?: string;
	formattedAddress?: string;
	location?: {
		latitude: number;
		longitude: number;
	};
}