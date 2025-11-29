import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import * as SecureStore from 'expo-secure-store';
import { JWT_TOKEN_KEY } from '@src/constants';
import { UserBasicData } from '@flow/shared';
import { setGlobalLogoutCallback } from '@src/services/api';

// Flexible user type that accepts partial user data

export interface AuthState {
	user: UserBasicData | null;
	token: string | null;
	isLoading: boolean;
	isAuthenticated: boolean;
}

interface AuthContextType extends AuthState {
	login: (token: string, user: UserBasicData) => Promise<void>;
	logout: () => Promise<void>;
	setUser: (user: UserBasicData | null) => void;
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

	const logout = useCallback(async () => {
		try {
			await SecureStore.deleteItemAsync(JWT_TOKEN_KEY);
			setToken(null);
			setUser(null);
		} catch (error) {
			console.error('Failed to clear auth token:', error);
		}
	}, []);

	// Register logout callback with API service on mount
	useEffect(() => {
		setGlobalLogoutCallback(logout);
	}, [logout]);

	// Initialize auth state from SecureStore on mount
	useEffect(() => {
		const initializeAuth = async () => {
			try {
				const storedToken = await SecureStore.getItemAsync(JWT_TOKEN_KEY);
				if (storedToken) {
					setToken(storedToken);
					// Note: User data will be fetched by AppNavigator via /api/users/me
				}
			} catch (error) {
				console.error('Failed to load auth token:', error);
			} finally {
				setIsLoading(false);
			}
		};

		initializeAuth();
	}, []);

	const value: AuthContextType = useMemo(
		() => ({
			user,
			token,
			isLoading,
			isAuthenticated: !!user && !!token,
			login,
			logout,
			setUser,
		}),
		[user?.id, token, isLoading, login, logout, setUser],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
