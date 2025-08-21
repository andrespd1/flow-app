import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import * as Crypto from 'expo-crypto';

type NotificationType = 'snackbar' | 'notification';

type NotificationPosition = 'top' | 'bottom';

type IconLibrary =
	| 'material'
	| 'material-community'
	| 'ionicons'
	| 'fontawesome'
	| 'fontawesome5'
	| 'antdesign'
	| 'entypo'
	| 'evilicons'
	| 'feather'
	| 'foundation'
	| 'octicons'
	| 'simpleline'
	| 'zocial';

interface NotificationOptions {
	icon?: string;
	iconLibrary?: IconLibrary;
	duration?: number;
	position?: NotificationPosition;
	backgroundColor?: string;
	type?: 'success' | 'error' | 'info' | 'warning';
}

// Default icons for notification types
const DEFAULT_ICONS = {
	success: 'check-circle',
	error: 'alert-circle',
	warning: 'alert-triangle',
	info: 'info-circle',
};

interface NotificationItem extends NotificationOptions {
	id: string;
	message: string;
	notificationType: NotificationType;
	timestamp: number;
}

interface NotificationContextValue {
	notifications: NotificationItem[];
	showSnackbar: (message: string, options?: NotificationOptions) => string;
	showNotification: (message: string, options?: NotificationOptions) => string;
	hideNotification: (id: string) => void;
	hideAll: () => void;
}

interface NotificationProviderProps {
	children: ReactNode;
	maxQueueSize?: number;
	defaultDuration?: number;
	defaultPosition?: NotificationPosition;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export const NotificationProvider = ({
	children,
	maxQueueSize = 5,
	defaultDuration = 4000,
	defaultPosition = 'top',
}: NotificationProviderProps) => {
	const [notifications, setNotifications] = useState<NotificationItem[]>([]);

	const addNotification = useCallback(
		(message: string, notificationType: NotificationType, options?: NotificationOptions): string => {
			const id = Crypto?.randomUUID();

			// Auto-assign default icon if type is provided but no icon is specified
			const finalIcon = options?.icon || (options?.type ? DEFAULT_ICONS[options.type] : undefined);

			const newNotification: NotificationItem = {
				id,
				message,
				notificationType,
				timestamp: Date.now(),
				duration: options?.duration ?? defaultDuration,
				position: options?.position ?? defaultPosition,
				icon: finalIcon,
				iconLibrary: options?.iconLibrary ?? 'material-community',
				backgroundColor: options?.backgroundColor,
				type: options?.type,
			};

			setNotifications((prev) => {
				const updated = [...prev, newNotification];
				// Limit queue size by removing oldest notifications
				if (updated.length > maxQueueSize) {
					return updated.slice(-maxQueueSize);
				}
				return updated;
			});

			return id;
		},
		[defaultDuration, defaultPosition, maxQueueSize],
	);

	const showSnackbar = (message: string, options?: NotificationOptions) => {
		return addNotification(message, 'snackbar', options);
	};

	const showNotification = (message: string, options?: NotificationOptions) => {
		return addNotification(message, 'notification', options);
	};

	const hideNotification = useCallback((id: string) => {
		setNotifications((prev) => prev.filter((notification) => notification.id !== id));
	}, []);

	const hideAll = useCallback(() => {
		setNotifications([]);
	}, []);

	const contextValue = useMemo(
		(): NotificationContextValue => ({
			notifications,
			showSnackbar,
			showNotification,
			hideNotification,
			hideAll,
		}),
		[notifications, addNotification, hideNotification, hideAll],
	);

	return <NotificationContext.Provider value={contextValue}>{children}</NotificationContext.Provider>;
};

export const useNotificationContext = () => {
	const context = useContext(NotificationContext);
	if (!context) {
		throw new Error('useNotificationContext must be used within a NotificationProvider');
	}
	return context;
};

export type { NotificationItem, NotificationOptions, NotificationPosition, IconLibrary };
