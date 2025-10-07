export interface LocationAutocompleteRequestBody {
	input: string;
	latitude?: number;
	longitude?: number;
	languageCode: string;
	regionCode?: string;
}