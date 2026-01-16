import { createContext, useState, useContext, useCallback, useEffect, ReactNode, useMemo } from 'react';
import * as Notifications from 'expo-notifications';
import { notificationsService } from '@services/notificationsService';
import { useAuth } from './AuthContext';

interface NotificationStateContextType {
	unreadCount: number;
	setUnreadCount: (count: number) => void;
	incrementUnreadCount: () => void;
	decrementUnreadCount: (count: number) => void;
	resetUnreadCount: () => void;
	refreshUnreadCount: () => Promise<void>;
}

const NotificationStateContext = createContext<NotificationStateContextType | undefined>(undefined);

interface NotificationStateProviderProps {
	children: ReactNode;
}

export function NotificationStateProvider({ children }: Readonly<NotificationStateProviderProps>) {
	const { isAuthenticated } = useAuth();
	const [unreadCount, setUnreadCount] = useState(0);

	const refreshUnreadCount = useCallback(async () => {
		if (!isAuthenticated) return;

		try {
			const response = await notificationsService.getUnreadCount();
			if (response.success && response.unreadCount !== undefined) {
				setUnreadCount(response.unreadCount);
			}
		} catch (error) {
			console.error('Failed to fetch unread count:', error);
		}
	}, [isAuthenticated]);

	useEffect(() => {
		refreshUnreadCount();
	}, [refreshUnreadCount]);

	useEffect(() => {
		if (!isAuthenticated) {
			setUnreadCount(0);
		}
	}, [isAuthenticated]);

	useEffect(() => {
		Notifications.setBadgeCountAsync(unreadCount);
	}, [unreadCount]);

	const incrementUnreadCount = useCallback(() => {
		setUnreadCount((prev) => prev + 1);
	}, []);

	const decrementUnreadCount = useCallback((count: number = 1) => {
		setUnreadCount((prev) => Math.max(0, prev - count));
	}, []);

	const resetUnreadCount = useCallback(() => {
		setUnreadCount(0);
	}, []);

	const contextValue = useMemo(
		() => ({
			unreadCount,
			setUnreadCount,
			incrementUnreadCount,
			decrementUnreadCount,
			resetUnreadCount,
			refreshUnreadCount,
		}),
		[
			unreadCount,
			setUnreadCount,
			incrementUnreadCount,
			decrementUnreadCount,
			resetUnreadCount,
			refreshUnreadCount,
		],
	);

	return (
		<NotificationStateContext.Provider value={contextValue}>{children}</NotificationStateContext.Provider>
	);
}

export function useNotificationState() {
	const context = useContext(NotificationStateContext);
	if (context === undefined) {
		throw new Error('useNotificationState must be used within a NotificationStateProvider');
	}
	return context;
}
