import type { Pagination } from '@flow/shared';

export interface PaginationParams {
	page: number;
	pageSize: number;
}

export interface PaginationResult extends Pagination {
	skip: number;
	take: number;
}