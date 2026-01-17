import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { BaseResponse } from '@flow/shared/responses';
import * as SecureStore from 'expo-secure-store';
import { JWT_TOKEN_KEY } from '@src/constants';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const getApiBaseUrl = (): string => {
	// Check if we have an environment variable set (from EAS build)
	const envApiUrl = Constants.expoConfig?.extra?.apiUrl;

	// Check if envApiUrl is a non-empty string
	if (envApiUrl && typeof envApiUrl === 'string') {
		return envApiUrl;
	}

	// Development mode: use localhost based on platform
	if (__DEV__) {
		if (Platform.OS === 'ios') {
			return 'http://192.168.10.31:3000';
		} else {
			return 'http://10.0.2.2:3000';
		}
	}

	// Fallback (should not reach here if properly configured)
	console.warn('No API URL configured, using production URL as fallback');
	return 'https://api.joinflow.app';
};

const API_BASE_URL = getApiBaseUrl();

let globalLogoutCallback: (() => void) | null = null;
let isLoggingOut = false;

export const setGlobalLogoutCallback = (callback: () => void) => {
	globalLogoutCallback = callback;
};

export const resetLogoutFlag = () => {
	isLoggingOut = false;
};

interface RequestOptions {
	requireAuth?: boolean;
	config?: AxiosRequestConfig;
}

export type ApiResponse<T extends BaseResponse> = T & { httpStatus?: number };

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

				// Handle 401 responses - trigger global logout
				const url = error.config?.url || '';
				const excludedEndpoints = ['/auth/logout'];
				const shouldExclude = excludedEndpoints.some((endpoint) => url.includes(endpoint));

				if (error.response?.status === 401 && !shouldExclude && !isLoggingOut) {
					if (__DEV__) {
						console.warn('🚨 Unauthorized response detected - triggering logout');
					}
					isLoggingOut = true;
					if (globalLogoutCallback) {
						globalLogoutCallback();
					}
				}

				return Promise.reject(error);
			},
		);
	}

	// Private helper to get auth headers when required
	private async getAuthHeaders(requireAuth: boolean): Promise<Record<string, string>> {
		if (!requireAuth) return {};

		try {
			const token = await SecureStore.getItemAsync(JWT_TOKEN_KEY);
			return token ? { Authorization: `Bearer ${token}` } : {};
		} catch (error) {
			console.warn('Failed to load auth token:', error);
			return {};
		}
	}

	private handleResponse<T extends BaseResponse>(response: AxiosResponse<T>): ApiResponse<T> {
		return {
			...response.data,
			httpStatus: response.status,
		};
	}

	private handleError(error: AxiosError): ApiResponse<BaseResponse> {
		if (error.response) {
			// Server responded with error status
			const responseData = error.response.data as any;
			return {
				success: false,
				error: responseData?.error || `HTTP ${error.response.status}: ${error.response.statusText}`,
				httpStatus: error.response.status,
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

	async get<T extends BaseResponse>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
		try {
			const { requireAuth = false, config } = options || {};
			const authHeaders = await this.getAuthHeaders(requireAuth);

			const response = await this.client.get<T>(endpoint, {
				...config,
				headers: {
					...config?.headers,
					...authHeaders,
				},
			});
			return this.handleResponse<T>(response);
		} catch (error) {
			return this.handleError(error as AxiosError) as ApiResponse<T>;
		}
	}

	async post<T extends BaseResponse>(
		endpoint: string,
		data?: any,
		options?: RequestOptions,
	): Promise<ApiResponse<T>> {
		try {
			const { requireAuth = false, config } = options || {};
			const authHeaders = await this.getAuthHeaders(requireAuth);

			const response = await this.client.post<T>(endpoint, data, {
				...config,
				headers: {
					...config?.headers,
					...authHeaders,
				},
			});
			return this.handleResponse<T>(response);
		} catch (error) {
			return this.handleError(error as AxiosError) as ApiResponse<T>;
		}
	}

	async put<T extends BaseResponse>(
		endpoint: string,
		data?: any,
		options?: RequestOptions,
	): Promise<ApiResponse<T>> {
		try {
			const { requireAuth = false, config } = options || {};
			const authHeaders = await this.getAuthHeaders(requireAuth);

			const response = await this.client.put<T>(endpoint, data, {
				...config,
				headers: {
					...config?.headers,
					...authHeaders,
				},
			});
			return this.handleResponse<T>(response);
		} catch (error) {
			return this.handleError(error as AxiosError) as ApiResponse<T>;
		}
	}

	async patch<T extends BaseResponse>(
		endpoint: string,
		data?: any,
		options?: RequestOptions,
	): Promise<ApiResponse<T>> {
		try {
			const { requireAuth = false, config } = options || {};
			const authHeaders = await this.getAuthHeaders(requireAuth);

			const response = await this.client.patch<T>(endpoint, data, {
				...config,
				headers: {
					...config?.headers,
					...authHeaders,
				},
			});
			return this.handleResponse<T>(response);
		} catch (error) {
			return this.handleError(error as AxiosError) as ApiResponse<T>;
		}
	}

	async delete<T extends BaseResponse>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
		try {
			const { requireAuth = false, config } = options || {};
			const authHeaders = await this.getAuthHeaders(requireAuth);

			const response = await this.client.delete<T>(endpoint, {
				...config,
				headers: {
					...config?.headers,
					...authHeaders,
				},
			});
			return this.handleResponse<T>(response);
		} catch (error) {
			return this.handleError(error as AxiosError) as ApiResponse<T>;
		}
	}

	// Method for FormData uploads with per-request authentication
	async postFormData<T extends BaseResponse>(
		endpoint: string,
		formData: FormData,
		options?: RequestOptions,
	): Promise<ApiResponse<T>> {
		try {
			const { requireAuth = false, config } = options || {};
			const authHeaders = await this.getAuthHeaders(requireAuth);

			const response = await this.client.post<T>(endpoint, formData, {
				...config,
				headers: {
					...config?.headers,
					...authHeaders,
					// Let axios set Content-Type automatically for FormData with proper boundary
					'Content-Type': 'multipart/form-data',
				},
			});
			return this.handleResponse<T>(response);
		} catch (error) {
			return this.handleError(error as AxiosError) as ApiResponse<T>;
		}
	}

	// Method for FormData uploads with PUT requests
	async putFormData<T extends BaseResponse>(
		endpoint: string,
		formData: FormData,
		options?: RequestOptions,
	): Promise<ApiResponse<T>> {
		try {
			const { requireAuth = false, config } = options || {};
			const authHeaders = await this.getAuthHeaders(requireAuth);

			const response = await this.client.put<T>(endpoint, formData, {
				...config,
				headers: {
					...config?.headers,
					...authHeaders,
					// Let axios set Content-Type automatically for FormData with proper boundary
					'Content-Type': 'multipart/form-data',
				},
			});
			return this.handleResponse<T>(response);
		} catch (error) {
			return this.handleError(error as AxiosError) as ApiResponse<T>;
		}
	}

	// Method to clear auth token from storage only (no global headers to clear)
	async clearAuthTokenFromStorage(): Promise<void> {
		try {
			await SecureStore.deleteItemAsync(JWT_TOKEN_KEY);
		} catch (error) {
			console.warn('Failed to clear auth token from storage:', error);
		}
	}

	// Helper method for uploading photos
	async uploadPhotos<T extends BaseResponse>(
		promptId: string,
		backImageUri: string,
		frontImageUri: string,
	): Promise<ApiResponse<T>> {
		const formData = new FormData();

		formData.append('backImage', {
			uri: backImageUri,
			type: 'image/jpeg',
			name: 'back_camera.jpg',
		} as any);

		formData.append('frontImage', {
			uri: frontImageUri,
			type: 'image/jpeg',
			name: 'front_camera.jpg',
		} as any);

		return this.postFormData<T>(`/photo-prompts/${promptId}/upload`, formData, { requireAuth: true });
	}
}

export const apiService = new ApiService();
