import type { ValidationResult } from '@app-types/validation';
import { VALIDATION_ERRORS } from '@constants/messages';

/**
 * Checks if a value is null or undefined
 * More explicit alternative to `value == null`
 */
export function isNullOrUndefined(value: unknown): value is null | undefined {
	return value === null || value === undefined;
}

export function validatePhoneNumber(phoneNumber: string): ValidationResult {
	if (!phoneNumber) {
		return { isValid: false, error: VALIDATION_ERRORS.PHONE_NUMBER_REQUIRED };
	}

	// Must start with +
	if (!phoneNumber.startsWith('+')) {
		return { isValid: false, error: VALIDATION_ERRORS.PHONE_NUMBER_INVALID_FORMAT };
	}

	// Remove + for further validation
	const numberWithoutPlus = phoneNumber.slice(1);

	// Must contain only digits after +
	if (!/^\d+$/.test(numberWithoutPlus)) {
		return { isValid: false, error: VALIDATION_ERRORS.PHONE_NUMBER_DIGITS_ONLY };
	}

	// Must be between 8 and 15 digits (international standard)
	if (numberWithoutPlus.length < 8 || numberWithoutPlus.length > 15) {
		return { isValid: false, error: VALIDATION_ERRORS.PHONE_NUMBER_LENGTH };
	}

	// Valid country codes start with 1-9 (no country code starts with 0)
	if (numberWithoutPlus.startsWith('0')) {
		return { isValid: false, error: VALIDATION_ERRORS.PHONE_NUMBER_INVALID_COUNTRY_CODE };
	}

	return { isValid: true };
}

export function validateLanguageCode(language: string): ValidationResult {
	if (!language) {
		return { isValid: false, error: VALIDATION_ERRORS.LANGUAGE_REQUIRED_VALIDATION };
	}

	const trimmedLanguage = language.trim();

	// Basic format validation for language codes (e.g., en, en-US, es-CO)
	const languageCodeRegex = /^[a-z]{2}(-[A-Z]{2})?$/;

	if (!languageCodeRegex.test(trimmedLanguage)) {
		return { isValid: false, error: VALIDATION_ERRORS.LANGUAGE_INVALID_FORMAT };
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

export function validateEmail(email: string): ValidationResult {
	if (!email) {
		return { isValid: false, error: VALIDATION_ERRORS.EMAIL_REQUIRED };
	}

	const trimmedEmail = email.trim().toLowerCase();

	// Standard email format validation
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

	if (!emailRegex.test(trimmedEmail)) {
		return { isValid: false, error: VALIDATION_ERRORS.EMAIL_INVALID_FORMAT };
	}

	return { isValid: true, value: trimmedEmail };
}