import type { ValidationResult } from '@app-types/validation';

export function validatePhoneNumber(phoneNumber: string): ValidationResult {
	if (!phoneNumber) {
		return { isValid: false, error: 'Phone number is required' };
	}

	// Must start with +
	if (!phoneNumber.startsWith('+')) {
		return { isValid: false, error: 'Phone number must include country calling code (e.g., +57310769170)' };
	}

	// Remove + for further validation
	const numberWithoutPlus = phoneNumber.slice(1);

	// Must contain only digits after +
	if (!/^\d+$/.test(numberWithoutPlus)) {
		return { isValid: false, error: 'Phone number can only contain digits after the + symbol' };
	}

	// Must be between 8 and 15 digits (international standard)
	if (numberWithoutPlus.length < 8 || numberWithoutPlus.length > 15) {
		return { isValid: false, error: 'Phone number must be between 8 and 15 digits long' };
	}

	// Valid country codes start with 1-9 (no country code starts with 0)
	if (numberWithoutPlus.startsWith('0')) {
		return { isValid: false, error: 'Invalid country calling code' };
	}

	return { isValid: true };
}

export function validateLanguageCode(language: string): ValidationResult {
	if (!language) {
		return { isValid: false, error: 'Language is required' };
	}

	const trimmedLanguage = language.trim();

	// Basic format validation for language codes (e.g., en, en-US, es-CO)
	const languageCodeRegex = /^[a-z]{2}(-[A-Z]{2})?$/;
	
	if (!languageCodeRegex.test(trimmedLanguage)) {
		return { isValid: false, error: 'Language must be a valid language code (e.g., en-US, es-CO)' };
	}

	// List of supported language codes (English and Spanish only)
	const supportedLanguages = [
		'en', 'en-US', 'en-GB', 'en-CA', 'en-AU',
		'es', 'es-ES', 'es-MX', 'es-CO', 'es-AR'
	];

	if (!supportedLanguages.includes(trimmedLanguage)) {
		return { isValid: false, error: `Unsupported language code. Supported languages: ${supportedLanguages.join(', ')}` };
	}

	return { isValid: true };
}