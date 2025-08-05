// Base response interfaces used across the entire API

/**
 * Base response with just success and error
 */
export interface BaseResponse {
	success: boolean;
	error?: string;
}

/**
 * Simple response with optional message
 */
export interface SimpleResponse extends BaseResponse {
	message?: string;
}

/**
 * Pagination metadata for list responses
 */
export interface Pagination {
	page: number;
	pageSize: number;
	total: number;
	totalPages: number;
	hasNext: boolean;
	hasPrev: boolean;
}

/**
 * Cursor-based pagination metadata
 */
export interface CursorPagination {
	limit: number;
	nextCursor?: string;
	prevCursor?: string;
	hasNext: boolean;
	hasPrev: boolean;
}

/**
 * Base response for paginated lists
 */
export interface PaginatedResponse extends BaseResponse {
	pagination?: Pagination;
}

/**
 * Base response for cursor-based paginated lists
 */
export interface CursorPaginatedResponse extends BaseResponse {
	pagination?: CursorPagination;
}