import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import * as SecureStore from 'expo-secure-store';
import * as Sentry from '@sentry/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { JWT_TOKEN_KEY, USER_LANGUAGE_KEY } from '@src/constants';
import { UserBasicData } from '@flow/shared';
import { setGlobalLogoutCallback, resetLogoutFlag } from '@src/services/api';
import { authService } from '@src/services/authService';
import { usersService } from '@src/services/usersService';

// Flexible user type that accepts partial user data

export interface AuthState {
	user: UserBasicData | null;
	token: string | null;
	isLoading: boolean;
	isAuthenticated: boolean;
	hasToken: boolean;
	needsProfileCompletion: boolean;
	needsTermsAcceptance: boolean;
}

interface AuthContextType extends AuthState {
	login: (token: string, user: UserBasicData) => Promise<void>;
	logout: () => Promise<void>;
	setUser: (user: UserBasicData | null) => void;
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
	const [user, setUser] = useState<UserBasicData | null>(null);
	const [token, setToken] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	const login = useCallback(async (newToken: string, userData: UserBasicData) => {
		try {
			await SecureStore.setItemAsync(JWT_TOKEN_KEY, newToken);
			setToken(newToken);
			setUser(userData);
		} catch (error) {
			console.error('Failed to save auth token:', error);
			throw error;
		}
	}, []);

	const clearAuthState = useCallback(async () => {
		await SecureStore.deleteItemAsync(JWT_TOKEN_KEY);
		setToken(null);
		setUser(null);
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
					}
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
