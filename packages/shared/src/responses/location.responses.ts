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
	formattedAddress?: string | null;
	shortFormattedAddress?: string | null;
	latitude?: number;
	longitude?: number;
	city?: string | null;
	state?: string | null;
	country?: string;
	countryCode?: string;
	neighborhood?: string | null;
	placeTypes?: string[];
	primaryType?: string | null;
}