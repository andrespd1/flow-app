/**
 * Input validation error messages
 */

export const VALIDATION_ERRORS = {
	REQUIRED_FIELD_MISSING: 'Required field is missing',
	EVENT_ID_REQUIRED: 'Event ID is required',
	PROMPT_ID_REQUIRED: 'Prompt ID is required',
	PHOTO_ID_REQUIRED: 'Photo ID is required',
	INVITATION_ID_REQUIRED: 'Invitation ID is required',
	NAME_REQUIRED: 'Name is required',
	LANGUAGE_REQUIRED: 'Language is required',
	TIMEZONE_REQUIRED: 'Timezone is required',
	INVALID_DATE_FORMAT: 'Invalid date format',
	INVALID_START_DATE_FORMAT: 'Invalid start date format',
	INVALID_END_DATE_FORMAT: 'Invalid end date format',
	INVALID_URL_FORMAT: 'Invalid URL format',
	INVALID_PROFILE_PHOTO_URL: 'Invalid profile photo URL format',
	INVALID_LANGUAGE_CODE: 'Invalid language code',
	INVALID_STATUS_PARAMETER: 'Invalid status parameter',
	INVALID_RESPONSE_TYPE: 'Response must be either "accept" or "decline"',
	ARRAY_REQUIRED: 'Must be an array',
	AT_LEAST_ONE_FIELD_REQUIRED: 'At least one field must be provided for update',
	AT_LEAST_ONE_INVITATION_REQUIRED: 'At least one of userIds or phoneNumbers is required',
	PAGE_MUST_BE_POSITIVE: 'Page must be greater than 0',
	PHONE_NUMBER_REQUIRED: 'Phone number is required',
	PHONE_NUMBER_INVALID_FORMAT: 'Phone number must include country calling code (e.g., +57310769170)',
	PHONE_NUMBER_DIGITS_ONLY: 'Phone number can only contain digits after the + symbol',
	PHONE_NUMBER_LENGTH: 'Phone number must be between 8 and 15 digits long',
	PHONE_NUMBER_INVALID_COUNTRY_CODE: 'Invalid country calling code',
	LANGUAGE_REQUIRED_VALIDATION: 'Language is required',
	LANGUAGE_INVALID_FORMAT: 'Language must be a valid language code (e.g., en-US, es-CO)',
	LANGUAGE_NOT_SUPPORTED: 'Unsupported language code',
	TERMS_VERSION_REQUIRED: 'Terms version is required',
	PHONE_AND_CODE_REQUIRED: 'Phone number and verification code are required',
	START_DATE_AFTER_END_DATE: 'Start date can not be updated after the end date',
	LOCATION_CAN_NOT_BE_UPDATED:
		'Location name can not be updated if location latitude and longitude are the same as current',
	LOCATION_COORDINATES_CAN_NOT_BE_UPDATED:
		'Location coordinates can not be updated if location name is not updated too',
	LOCATION_NAME_NOT_EMPTY: 'The location name can not be empty',
	BOTH_COORDINATES_REQUIRED_TO_UPDATE: 'Both latitude and longitude are required to update location',
	INVALID_LIMIT: 'Limit must be between 1 and 100',
} as const;
