import logger from '@config/logger';
import { LOCATION_ERRORS } from '@constants/messages';
import type { LocationAutocompleteRequestBody } from '@flow/shared/requests';
import type { LocationAutocompleteResponse, PlaceDetailsResponse } from '@flow/shared/responses';

export class LocationService {
	private readonly googlePlacesBaseUrl = 'https://places.googleapis.com/v1/places';
	private readonly apiKey = process.env.GCP_MAPS_API_KEY;
	private readonly DEFAULT_RADIUS = 25000; // 25km in meters

	async getPlaceAutocomplete(
		requestData: LocationAutocompleteRequestBody,
	): Promise<LocationAutocompleteResponse> {
		try {
			const { input, latitude, longitude, languageCode, regionCode } = requestData;

			// Validate required fields
			if (!input || input.trim().length === 0) {
				logger.debug('Place autocomplete failed: empty input');
				return {
					success: false,
					error: LOCATION_ERRORS.INPUT_REQUIRED,
				};
			}

			// Validate coordinates: both must be provided together or both omitted
			const hasLatitude = typeof latitude === 'number';
			const hasLongitude = typeof longitude === 'number';

			if (hasLatitude !== hasLongitude) {
				logger.debug('Place autocomplete failed: coordinates must be provided together');
				return {
					success: false,
					error: LOCATION_ERRORS.COORDINATES_MUST_BE_PROVIDED_TOGETHER,
				};
			}

			if (!languageCode || languageCode.trim().length === 0) {
				logger.debug('Place autocomplete failed: language code required');
				return {
					success: false,
					error: LOCATION_ERRORS.LANGUAGE_CODE_REQUIRED,
				};
			}

			if (input.trim().length < 1) {
				logger.debug('Place autocomplete failed: input too short', {
					inputLength: input.trim().length,
				});
				return {
					success: false,
					error: LOCATION_ERRORS.INPUT_TOO_SHORT,
				};
			}

			// Check if API key is configured
			if (!this.apiKey) {
				logger.error('Google Maps API key is not configured');
				return {
					success: false,
					error: LOCATION_ERRORS.API_KEY_MISSING,
				};
			}

			// Prepare request body for Google Places API
			const requestBody: any = {
				input: input.trim(),
				languageCode: languageCode.trim(),
			};

			// Only add locationBias if both coordinates are provided
			if (hasLatitude && hasLongitude) {
				requestBody.locationBias = {
					circle: {
						center: {
							latitude,
							longitude,
						},
						radius: this.DEFAULT_RADIUS,
					},
				};
			}

			// Add optional parameters if provided
			if (regionCode) {
				requestBody.regionCode = regionCode;
			}

			// Call Google Places Autocomplete API
			const response = await fetch(`${this.googlePlacesBaseUrl}:autocomplete`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'X-Goog-Api-Key': this.apiKey,
				},
				body: JSON.stringify(requestBody),
			});

			if (!response.ok) {
				const errorText = await response.text();
				logger.error('Google Places API error', {
					status: response.status,
					statusText: response.statusText,
					error: errorText,
				});

				return {
					success: false,
					error: LOCATION_ERRORS.GOOGLE_API_ERROR,
				};
			}

			const googleResponse: any = await response.json();

			// Transform Google's response to unified format
			const placeSuggestions: any[] = [];
			const querySuggestions: any[] = [];

			if (googleResponse.suggestions) {
				for (const suggestion of googleResponse.suggestions) {
					if (suggestion.placePrediction) {
						const place = suggestion.placePrediction;
						const mainText = place.structuredFormat?.mainText?.text || place.text?.text || '';
						const secondaryText = place.structuredFormat?.secondaryText?.text || null;

						// Extract matches from mainText if available
						const matches =
							place.structuredFormat?.mainText?.matches?.map((match: any) => ({
								startOffset: 0, // Google doesn't provide startOffset, assume 0
								endOffset: match.endOffset || 0,
							})) ||
							place.text?.matches?.map((match: any) => ({
								startOffset: 0,
								endOffset: match.endOffset || 0,
							})) ||
							null;

						placeSuggestions.push({
							placeId: place.placeId,
							name: mainText,
							details: secondaryText,
							matches,
							type: 'place',
						});
					}

					if (suggestion.queryPrediction) {
						const query = suggestion.queryPrediction;
						const matches =
							query.text?.matches?.map((match: any) => ({
								startOffset: 0,
								endOffset: match.endOffset || 0,
							})) || null;

						querySuggestions.push({
							placeId: null,
							name: query.text?.text || '',
							details: null,
							matches,
							type: 'query',
						});
					}
				}
			}

			// Sort: placeSuggestions first, then querySuggestions
			const suggestions = [...placeSuggestions, ...querySuggestions];

			logger.info('Place autocomplete successful', {
				input: input.substring(0, 50),
				suggestionCount: suggestions.length,
			});

			return {
				success: true,
				suggestions,
			};
		} catch (error: any) {
			logger.error('Error in getPlaceAutocomplete service', {
				error: error.message,
				input: requestData.input?.substring(0, 50),
			});

			return {
				success: false,
				error: LOCATION_ERRORS.AUTOCOMPLETE_FAILED,
			};
		}
	}

	async getPlaceDetails(placeId: string): Promise<PlaceDetailsResponse> {
		try {
			// Validate required fields
			if (!placeId || placeId.trim().length === 0) {
				logger.debug('Place details failed: empty placeId');
				return {
					success: false,
					error: LOCATION_ERRORS.PLACE_ID_REQUIRED,
				};
			}

			// Check if API key is configured
			if (!this.apiKey) {
				logger.error('Google Maps API key is not configured');
				return {
					success: false,
					error: LOCATION_ERRORS.API_KEY_MISSING,
				};
			}

			// Call Google Places Details API
			const placeDetailsUrl = `${this.googlePlacesBaseUrl}/${placeId}`;
			const response = await fetch(placeDetailsUrl, {
				method: 'GET',
				headers: {
					'Content-Type': 'application/json',
					'X-Goog-Api-Key': this.apiKey,
					'X-Goog-FieldMask':
						'id,displayName,formattedAddress,shortFormattedAddress,location,addressComponents,types,primaryType',
				},
			});

			if (!response.ok) {
				const errorText = await response.text();
				logger.error('Google Places API error', {
					status: response.status,
					statusText: response.statusText,
					error: errorText,
				});

				return {
					success: false,
					error: LOCATION_ERRORS.GOOGLE_API_ERROR,
				};
			}

			const googleResponse: any = await response.json();

			// Validate required fields from Google's response
			const missingFields: string[] = [];
			if (!googleResponse.id) missingFields.push('id');
			if (!googleResponse.displayName?.text) missingFields.push('displayName');
			if (!googleResponse.location) missingFields.push('location');

			if (missingFields.length > 0) {
				logger.error('Place details incomplete: missing required fields', {
					placeId: placeId.substring(0, 20),
					missingFields,
				});
				return {
					success: false,
					error: LOCATION_ERRORS.PLACE_DETAILS_FAILED,
				};
			}

			// Extract address components
			let city: string | null = null;
			let state: string | null = null;
			let country: string | null = null;
			let countryCode: string | null = null;
			let neighborhood: string | null = null;

			if (googleResponse.addressComponents) {
				for (const component of googleResponse.addressComponents) {
					const types = component.types || [];

					// Extract city (locality or administrative_area_level_2)
					if (types.includes('locality') || (!city && types.includes('administrative_area_level_2'))) {
						city = component.longText || component.shortText;
					}

					// Extract state (administrative_area_level_1)
					if (types.includes('administrative_area_level_1')) {
						state = component.longText || component.shortText;
					}

					// Extract country
					if (types.includes('country')) {
						country = component.longText;
						countryCode = component.shortText;
					}

					// Extract neighborhood
					if (types.includes('neighborhood') || types.includes('sublocality')) {
						neighborhood = component.longText || component.shortText;
					}
				}
			}

			// Transform Google's response to our format
			const placeDetails: PlaceDetailsResponse = {
				success: true,
				id: googleResponse.id,
				displayName: googleResponse.displayName.text,
				formattedAddress: googleResponse.formattedAddress || null,
				shortFormattedAddress: googleResponse.shortFormattedAddress || null,
				latitude: googleResponse.location.latitude,
				longitude: googleResponse.location.longitude,
				city: city || null,
				state: state || null,
				country: country || '',
				countryCode: countryCode || '',
				neighborhood: neighborhood || null,
				placeTypes: googleResponse.types || [],
				primaryType: googleResponse.primaryType || null,
			};

			logger.info('Place details retrieved successfully', {
				placeId: placeId.substring(0, 20),
				hasFormattedAddress: !!placeDetails.formattedAddress,
				city: placeDetails.city,
				country: placeDetails.country,
				typesCount: placeDetails.placeTypes?.length || 0,
			});

			return placeDetails;
		} catch (error: any) {
			logger.error('Error in getPlaceDetails service', {
				error: error.message,
				placeId: placeId?.substring(0, 20),
			});

			return {
				success: false,
				error: LOCATION_ERRORS.PLACE_DETAILS_FAILED,
			};
		}
	}
}

export const locationService = new LocationService();
