import { BaseResponse } from './base.responses';

export interface LocationSuggestion {
	placeId: string | null;
	name: string;
	details: string | null;
	distance: number | null;
	matches: Array<{
		startOffset: number;
		endOffset: number;
	}> | null;
	type: 'place' | 'query';
}

export interface LocationAutocompleteResponse extends BaseResponse {
	suggestions?: LocationSuggestion[];
}