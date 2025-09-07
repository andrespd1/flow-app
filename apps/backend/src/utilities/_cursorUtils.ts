import { VALIDATION_ERRORS } from '@constants/messages';

export interface CursorValidationResult {
	isValid: boolean;
	error?: string;
	cursor?: string;
	pageSize?: number;
}

/**
 * Encode cursor ID to base64 string
 */
export function encodeCursor(id: string): string {
	try {
		return Buffer.from(id).toString('base64');
	} catch (error) {
		throw new Error('Failed to encode cursor');
	}
}

/**
 * Decode base64 cursor string to cursor ID
 */
export function decodeCursor(cursor: string): string {
	try {
		const decoded = Buffer.from(cursor, 'base64').toString('utf-8');
		
		if (!decoded || decoded.trim() === '') {
			throw new Error('Invalid cursor format');
		}
		
		return decoded;
	} catch (error) {
		throw new Error('Invalid cursor format');
	}
}

/**
 * Validate cursor and pageSize parameters from query
 */
export function validateAndParseCursor(
	query: any,
	maxPageSize: number = 100,
): CursorValidationResult {
	// Parse pageSize
	const pageSize = parseInt(query.pageSize as string) || 10;
	
	// Validate pageSize
	if (pageSize < 1 || pageSize > maxPageSize) {
		return {
			isValid: false,
			error: `Page size must be between 1 and ${maxPageSize}`,
		};
	}
	
	// If no cursor provided, return valid result
	if (!query.cursor) {
		return {
			isValid: true,
			pageSize,
		};
	}
	
	// Validate and decode cursor
	try {
		const cursor = decodeCursor(query.cursor as string);
		
		return {
			isValid: true,
			cursor,
			pageSize,
		};
	} catch (error) {
		return {
			isValid: false,
			error: VALIDATION_ERRORS.INVALID_CURSOR_FORMAT,
		};
	}
}