const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || 'http://localhost:3000';

export class ApiError extends Error {
	constructor(
		message: string,
		public statusCode?: number,
	) {
		super(message);
		this.name = 'ApiError';
	}
}

interface ApiResponse<T = any> {
	success: boolean;
	data?: T;
	message?: string;
	error?: string;
}

export async function apiClient<T = any>(
	endpoint: string,
	options?: RequestInit,
): Promise<ApiResponse<T>> {
	const url = `${API_BASE_URL}${endpoint}`;

	try {
		const response = await fetch(url, {
			headers: {
				'Content-Type': 'application/json',
				...options?.headers,
			},
			...options,
		});

		const data = await response.json();

		if (!response.ok) {
			throw new ApiError(
				data.error || 'An error occurred while making the request',
				response.status,
			);
		}

		return data;
	} catch (error) {
		if (error instanceof ApiError) {
			throw error;
		}

		// Network or parsing errors
		throw new ApiError('Failed to connect to the server. Please try again later.');
	}
}
