import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import * as SecureStore from 'expo-secure-store';
import * as Sentry from '@sentry/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { JWT_TOKEN_KEY, USER_LANGUAGE_KEY } from '@src/constants';
import { setGlobalLogoutCallback, resetLogoutFlag } from '@src/services/api';
import { authService } from '@src/services/authService';
import { usersService } from '@src/services/usersService';
import { analyticsService } from '@src/services/analytics';
import { GetCurrentUserResponse } from '@flow/shared';

// Flexible user type that accepts partial user data
type AuthenticatedUser = NonNullable<GetCurrentUserResponse['user']>;

export interface AuthState {
	user: AuthenticatedUser | null;
	token: string | null;
	isLoading: boolean;
	isAuthenticated: boolean;
	hasToken: boolean;
	needsProfileCompletion: boolean;
	needsTermsAcceptance: boolean;
}

interface AuthContextType extends AuthState {
	login: (token: string, user: AuthenticatedUser) => Promise<void>;
	logout: () => Promise<void>;
	setUser: (user: AuthenticatedUser | null) => void;
	clearAuthState: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error('useAuth must be used within AuthProvider');
	}
	return context;
};

interface AuthProviderProps {
	children: React.ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
	const [user, setUser] = useState<AuthenticatedUser | null>(null);
	const [token, setToken] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	const login = useCallback(async (newToken: string, userData: AuthenticatedUser) => {
		try {
			await SecureStore.setItemAsync(JWT_TOKEN_KEY, newToken);
			setToken(newToken);
			setUser(userData);

			// Identify user in analytics with language preference
			await analyticsService.identify(userData.id, {
				$name: userData.name || undefined,
				$username: userData.username || undefined,
				$phone: userData.phoneNumber || undefined,
				language: userData.language || undefined,
				has_profile_photo: !!userData.profilePhotoUrl,
			});
		} catch (error) {
			console.error('Failed to save auth token:', error);
			throw error;
		}
	}, []);

	const clearAuthState = useCallback(async () => {
		await SecureStore.deleteItemAsync(JWT_TOKEN_KEY);
		await SecureStore.deleteItemAsync(USER_LANGUAGE_KEY);
		setToken(null);
		setUser(null);

		// Reset analytics on logout
		await analyticsService.reset();
	}, []);

	const logout = useCallback(async () => {
		try {
			// Call logout endpoint to invalidate token on backend
			const token = await SecureStore.getItemAsync(JWT_TOKEN_KEY);
			if (!token) {
				return;
			}
			const response = await authService.logout();

			// Only clear token if backend logout succeeded
			if (response.success) {
				await clearAuthState();
			} else if (response.httpStatus === 401) {
				console.warn('Token already invalid, clearing local storage');
				await clearAuthState();
			}
		} catch (error) {
			console.error('Failed to logout:', error);
			throw error;
		} finally {
			resetLogoutFlag();
		}
	}, [clearAuthState]);

	// Register logout callback with API service on mount
	useEffect(() => {
		setGlobalLogoutCallback(logout);
	}, [logout]);

	// Sync user with Sentry for feedback and error tracking
	useEffect(() => {
		if (user) {
			Sentry.setUser({ id: user.id, username: user.username });
		} else {
			Sentry.setUser(null);
		}
	}, [user]);

	// Initialize auth state from SecureStore on mount
	useEffect(() => {
		const initializeAuth = async () => {
			try {
				const storedToken = await SecureStore.getItemAsync(JWT_TOKEN_KEY);
				if (storedToken) {
					setToken(storedToken);

					// Fetch user data to validate token
					const response = await usersService.getCurrentUser();
					if (response.success && response.user) {
						setUser(response.user);

						// Sync backend language to local storage (backend is source of truth on login)
						if (response.user.language) {
							try {
								await AsyncStorage.setItem(USER_LANGUAGE_KEY, response.user.language);
							} catch (storageError) {
								console.error('Failed to sync language to storage:', storageError);
							}
						}

						// Identify user in analytics with language preference
						await analyticsService.identify(response.user.id, {
							$name: response.user.name || undefined,
							$username: response.user.username || undefined,
							$phone: response.user.phoneNumber || undefined,
							language: response.user.language || undefined,
							has_profile_photo: !!response.user.profilePhotoUrl,
						});

						// Track app opened with auth state
						const needsProfileCompletion = !response.user.isProfileComplete;
						const needsTermsAcceptance = response.user.isProfileComplete && !response.user.hasAcceptedTerms;
						const isAuthenticated = response.user.isProfileComplete && response.user.hasAcceptedTerms;

						let authState: 'authenticated' | 'onboarding' | 'logged_out' = 'logged_out';
						if (isAuthenticated) {
							authState = 'authenticated';
						} else if (needsProfileCompletion || needsTermsAcceptance) {
							authState = 'onboarding';
						}

						await analyticsService.trackAppOpened({
							is_fresh_launch: true,
							auth_state: authState,
						});
					}
				} else {
					// No token, user is logged out
					await analyticsService.trackAppOpened({
						is_fresh_launch: true,
						auth_state: 'logged_out',
					});
				}
			} catch (error) {
				console.error('Failed to initialize auth:', error);
			} finally {
				setIsLoading(false);
			}
		};

		initializeAuth();
	}, []);

	const value: AuthContextType = useMemo(() => {
		const hasToken = !!token;
		const needsProfileCompletion = hasToken && !!user && !user.isProfileComplete;
		const needsTermsAcceptance = hasToken && !!user && user.isProfileComplete && !user.hasAcceptedTerms;
		const isAuthenticated = hasToken && !!user && user.isProfileComplete && user.hasAcceptedTerms;

		return {
			user,
			token,
			isLoading,
			isAuthenticated,
			hasToken,
			needsProfileCompletion,
			needsTermsAcceptance,
			login,
			logout,
			setUser,
			clearAuthState,
		};
	}, [user, token, isLoading, login, logout, setUser, clearAuthState]);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
