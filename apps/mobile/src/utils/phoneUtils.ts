import { getCountryCallingCode, CountryCode } from 'libphonenumber-js';

/**
 * Convert alphabetic country code ('us') to numeric calling code ('1')
 * Returns '1' (US) as fallback if conversion fails
 */
export function getNumericCountryCode(alphabeticCode?: string): string {
	if (!alphabeticCode) return '1';

	try {
		return getCountryCallingCode(alphabeticCode.toUpperCase() as CountryCode);
	} catch {
		return '1';
	}
}
 
/**
 * Format phone number for API: +{numericCountryCode}{digits}
 */
export function formatPhoneForAPI(digits?: string, alphabeticCountryCode?: string): string | null {
	console.log(digits, alphabeticCountryCode);
	if (!digits) return null;

	const numericCode = getNumericCountryCode(alphabeticCountryCode);
	return `+${numericCode}${digits}`;
}
