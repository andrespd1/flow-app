import type { PaginationParams } from '../types/pagination';
import { validatePaginationParams, parsePaginationQuery } from './_paginationUtils';

export interface PaginationValidationResult {
	isValid: boolean;
	error?: string;
	params?: PaginationParams;
}

/**
 * Validate and parse pagination parameters from request query
 * Returns validation result with parsed parameters or error message
 */
export function validateAndParsePagination(
	query: any,
	maxPageSize: number = 100,
): PaginationValidationResult {
	// Parse query parameters
	const { page, pageSize } = parsePaginationQuery(query);

	// Validate parameters
	const validation = validatePaginationParams(page, pageSize, maxPageSize);

	if (!validation.isValid) {
		return {
			isValid: false,
			error: validation.error,
		};
	}

	return {
		isValid: true,
		params: { page, pageSize },
	};
}