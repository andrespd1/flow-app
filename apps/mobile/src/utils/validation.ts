interface ValidationResult {
	isValid: boolean;
	error?: string;
}

/**
 * Validates a user's name with inclusive rules that respect diverse naming conventions
 * while maintaining security and database compatibility.
 * 
 * Rules:
 * - Not empty after trimming
 * - Length between 1-100 characters
 * - Allows international characters, hyphens, apostrophes, spaces, and periods
 * - No emojis (accessibility and database compatibility)
 * - No other special characters
 */
export const validateName = (name: string): ValidationResult => {
	const trimmed = name.trim();

	// Basic required field check
	if (!trimmed) {
		return {
			isValid: false,
			error: 'Name is required',
		};
	}

	// Length validation (reasonable limits)
	if (trimmed.length > 100) {
		return {
			isValid: false,
			error: 'Name is too long (maximum 100 characters)',
		};
	}

	// Character validation - inclusive pattern that allows:
	// - Latin letters (a-z, A-Z)
	// - Extended Latin characters (U+00C0-U+024F: Latin supplements, Latin Extended A & B)
	// - Latin Additional characters (U+1E00-U+1EFF: Latin Extended Additional)
	// - Spaces, hyphens, apostrophes, and periods
	const allowedPattern = /^[a-zA-Z\u00C0-\u024F\u1E00-\u1EFF\s\-'.]+$/;
	
	if (!allowedPattern.test(trimmed)) {
		return {
			isValid: false,
			error: 'Name contains invalid characters. Only letters, spaces, hyphens, apostrophes, and periods are allowed.',
		};
	}

	// Additional check for consecutive spaces (cosmetic)
	if (/\s{2,}/.test(trimmed)) {
		return {
			isValid: false,
			error: 'Name cannot contain consecutive spaces',
		};
	}

	// Check for leading/trailing special characters
	if (/(^[\s\-'.])|([\s\-'.]$)/.test(trimmed)) {
		return {
			isValid: false,
			error: 'Name cannot start or end with spaces or special characters',
		};
	}

	return {
		isValid: true,
	};
};