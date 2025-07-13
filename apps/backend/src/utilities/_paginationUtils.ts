import type { PaginationParams, PaginationResult } from '../types/pagination';
import { VALIDATION_ERRORS } from '@constants/messages';

/**
 * Calculate pagination metadata and query parameters
 */
export function calculatePagination(
	page: number,
	pageSize: number,
	total: number,
): PaginationResult {
	const totalPages = Math.ceil(total / pageSize);
	const skip = (page - 1) * pageSize;

	return {
		page,
		pageSize,
		total,
		totalPages,
		hasNext: page < totalPages,
		hasPrev: page > 1,
		skip,
		take: pageSize,
	};
}

/**
 * Validate pagination parameters
 */
export function validatePaginationParams(
	page: number,
	pageSize: number,
	maxPageSize: number = 100,
): { isValid: boolean; error?: string } {
	if (page < 1) {
		return {
			isValid: false,
			error: VALIDATION_ERRORS.PAGE_MUST_BE_POSITIVE,
		};
	}

	if (pageSize < 1 || pageSize > maxPageSize) {
		return {
			isValid: false,
			error: `Page size must be between 1 and ${maxPageSize}`,
		};
	}

	return { isValid: true };
}

/**
 * Parse pagination query parameters with defaults
 */
export function parsePaginationQuery(query: any): PaginationParams {
	const page = parseInt(query.page as string) || 1;
	const pageSize = parseInt(query.pageSize as string) || 10;

	return { page, pageSize };
}