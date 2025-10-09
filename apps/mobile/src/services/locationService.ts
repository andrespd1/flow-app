import { apiService } from './api';
import type { LocationAutocompleteRequestBody } from '@flow/shared/requests';
import type { LocationAutocompleteResponse, LocationSuggestion, PlaceDetailsResponse } from '@flow/shared/responses';

export const getPlaceAutocomplete = async (
	requestData: LocationAutocompleteRequestBody,
	signal: AbortSignal,
): Promise<LocationAutocompleteResponse> => {
	try {

		const response = await apiService.post<LocationAutocompleteResponse>(
			'/location/autocomplete',
			requestData,
			{
				requireAuth: true,
				config: { signal },
			},
		);

		return response;
	} catch (error: any) {
		// Check if it's an abort error
		if (error.name === 'AbortError' || error.code === 'ERR_CANCELED') {
			return {
				success: false,
				error: 'Request cancelled',
			};
		}

		return {
			success: false,
			error: error.message || 'Network error occurred',
		};
	}
};

export const getPlaceDetails = async (placeId: string): Promise<PlaceDetailsResponse> => {
	try {
		const response = await apiService.get<PlaceDetailsResponse>(`/location/details/${placeId}`, {
			requireAuth: true,
		});

		return response;
	} catch (error: any) {
		return {
			success: false,
			error: error.message || 'Network error occurred',
		};
	}
};

// Export shared types for component use
export type { LocationSuggestion };