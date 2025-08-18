import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { BaseResponse } from '@flow/shared/responses';

const API_BASE_URL = 'http://localhost:3000';

class ApiService {
	private readonly client: AxiosInstance;

	constructor(baseUrl: string = API_BASE_URL) {
		this.client = axios.create({
			baseURL: `${baseUrl}/api`,
			timeout: 10000,
			headers: {
				'Content-Type': 'application/json',
			},
		});

		this.setupInterceptors();
	}

	private setupInterceptors(): void {
		// Request interceptor for debugging and auth
		this.client.interceptors.request.use(
			(config) => {
				if (__DEV__) {
					console.log('📤 API Request:', {
						method: config.method?.toUpperCase(),
						url: config.url,
						baseURL: config.baseURL,
						data: config.data,
						headers: config.headers,
					});
				}
				return config;
			},
			(error: Error) => {
				if (__DEV__) {
					console.warn('📤 Request Error:', error);
				}
				return Promise.reject(error);
			},
		);

		// Response interceptor for debugging and error handling
		this.client.interceptors.response.use(
			(response: AxiosResponse) => {
				if (__DEV__) {
					console.log('📥 API Response:', {
						status: response.status,
						url: response.config.url,
						data: response.data,
					});
				}
				return response;
			},
			(error: AxiosError) => {
				if (__DEV__) {
					console.warn('📥 Response Error:', {
						status: error.response?.status,
						url: error.config?.url,
						data: error.response?.data,
						message: error.message,
					});
				}
				return Promise.reject(error);
			},
		);
	}

	private handleResponse<T extends BaseResponse>(response: AxiosResponse<T>): T {
		return response.data;
	}

	private handleError(error: AxiosError): BaseResponse {
		if (error.response) {
			// Server responded with error status
			const responseData = error.response.data as any;
			return {
				success: false,
				error: responseData?.error || `HTTP ${error.response.status}: ${error.response.statusText}`,
			};
		} else if (error.request) {
			// Request was made but no response received
			return {
				success: false,
				error: 'Network error - no response received',
			};
		} else {
			// Something else happened
			return {
				success: false,
				error: error.message || 'An unexpected error occurred',
			};
		}
	}

	async get<T extends BaseResponse>(endpoint: string, config?: AxiosRequestConfig): Promise<T> {
		try {
			const response = await this.client.get<T>(endpoint, config);
			return this.handleResponse<T>(response);
		} catch (error) {
			return this.handleError(error as AxiosError) as T;
		}
	}

	async post<T extends BaseResponse>(endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
		try {
			const response = await this.client.post<T>(endpoint, data, config);
			return this.handleResponse<T>(response);
		} catch (error) {
			return this.handleError(error as AxiosError) as T;
		}
	}

	async put<T extends BaseResponse>(endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
		try {
			const response = await this.client.put<T>(endpoint, data, config);
			return this.handleResponse<T>(response);
		} catch (error) {
			return this.handleError(error as AxiosError) as T;
		}
	}

	async patch<T extends BaseResponse>(endpoint: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
		try {
			const response = await this.client.patch<T>(endpoint, data, config);
			return this.handleResponse<T>(response);
		} catch (error) {
			return this.handleError(error as AxiosError) as T;
		}
	}

	async delete<T extends BaseResponse>(endpoint: string, config?: AxiosRequestConfig): Promise<T> {
		try {
			const response = await this.client.delete<T>(endpoint, config);
			return this.handleResponse<T>(response);
		} catch (error) {
			return this.handleError(error as AxiosError) as T;
		}
	}

	// Method to set authorization header for authenticated requests
	setAuthToken(token: string): void {
		this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
	}

	// Method to remove authorization header
	clearAuthToken(): void {
		delete this.client.defaults.headers.common['Authorization'];
	}

	// Method to update base URL if needed
	updateBaseUrl(newBaseUrl: string): void {
		this.client.defaults.baseURL = `${newBaseUrl}/api`;
	}
}

export const apiService = new ApiService();
