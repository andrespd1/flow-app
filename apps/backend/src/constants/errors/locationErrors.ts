/**
 * Location-specific error messages
 */

export const LOCATION_ERRORS = {
	INPUT_REQUIRED: 'Input is required',
	INPUT_TOO_SHORT: 'Input must be at least 1 character long',
	COORDINATES_MUST_BE_PROVIDED_TOGETHER: 'Both latitude and longitude must be provided together',
	LANGUAGE_CODE_REQUIRED: 'Language code is required',
	INVALID_REGION_CODE: 'Invalid region code format',
	INVALID_LANGUAGE_CODE: 'Invalid language code format',
	GOOGLE_API_ERROR: 'Google Places API error',
	GOOGLE_API_UNAVAILABLE: 'Google Places API is currently unavailable',
	AUTOCOMPLETE_FAILED: 'Failed to get place autocomplete suggestions',
	API_KEY_MISSING: 'Google Maps API key is not configured',
	PLACE_ID_REQUIRED: 'Place ID is required',
	PLACE_DETAILS_FAILED: 'Failed to get place details',
} as const;