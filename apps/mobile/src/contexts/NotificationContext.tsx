import React, {
	createContext,
	useContext,
	useState,
	useCallback,
	useMemo,
	ReactNode,
	useEffect,
	useRef,
} from 'react';
import * as Crypto from 'expo-crypto';
import * as Notifications from 'expo-notifications';
import { AppState, Platform } from 'react-native';
import { IconLibrary } from '@src/components/base/Icon';
import { notificationsService } from '@src/services/notificationsService';
import { getDeviceId } from '@src/utils/deviceInfo';
import { useAuth } from './AuthContext';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '@src/navigation/types';
import {
	isValidNotificationPayload,
	validateRequiredFields,
	NotificationPayload,
} from '@src/types/notificationPayload';
import { navigateFromPushNotification } from '@src/utils/notificationNavigation';

// Configure how notifications should be handled when app is in foreground
Notifications.setNotificationHandler({
	handleNotification: async () => ({
		shouldPlaySound: true,
		shouldSetBadge: true,
		shouldShowBanner: true,
		shouldShowList: true,
	}),
});

type NotificationType = 'snackbar' | 'notification';

type NotificationPosition = 'top' | 'bottom';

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

interface PushNotificationPermissionStatus {
	granted: boolean;
	canAskAgain: boolean;
	status: Notifications.PermissionStatus;
}

interface NotificationContextValue {
	notifications: NotificationItem[];
	showSnackbar: (message: string, options?: NotificationOptions) => string;
	showNotification: (message: string, options?: NotificationOptions) => string;
	hideNotification: (id: string) => void;
	hideAll: () => void;
	// Push notification methods
	pushPermissionStatus: PushNotificationPermissionStatus | null;
	requestPushPermission: () => Promise<{ granted: boolean; token?: string }>;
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
	const { isAuthenticated } = useAuth();
	const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
	const [notifications, setNotifications] = useState<NotificationItem[]>([]);
	const [pushPermissionStatus, setPushPermissionStatus] = useState<PushNotificationPermissionStatus | null>(
		null,
	);
	const previousGrantedStatus = useRef<boolean | null>(null);
	const lastRegisteredToken = useRef<string | null>(null);

	// Handler for routing based on notification payload
	const handleNotificationRoute = useCallback(
		async (payload: NotificationPayload) => {
			try {
				await notificationsService.markNotificationsAsRead([payload.notificationId]);
			} catch (error) {
				console.error('Failed to mark notification as read:', error);
			}
			navigateFromPushNotification(navigation, payload);
		},
		[navigation],
	);

	// Setup Android notification channel (required for Android 8.0+)
	useEffect(() => {
		if (Platform.OS === 'android') {
			Notifications.setNotificationChannelAsync('default', {
				name: 'Default',
				importance: Notifications.AndroidImportance.HIGH,
				vibrationPattern: [0, 250, 250, 250],
				lightColor: '#FF231F7C',
				sound: 'notification',
				enableVibrate: true,
			}).catch((error) => {
				console.error('Error setting up notification channel:', error);
			});
		}
	}, []);

	const registerPushToken = useCallback(async (token: string): Promise<void> => {
		try {
			// Skip registration if this token was already registered
			if (lastRegisteredToken.current === token) {
				return;
			}

			const platform = Platform.OS === 'ios' ? 'IOS' : 'ANDROID';
			const deviceId = await getDeviceId();

			const result = await notificationsService.registerPushToken(token, platform, deviceId || undefined);

			if (result.success) {
				lastRegisteredToken.current = token;
			} else {
				console.error('Failed to register push token:', result.error);
			}
		} catch (error) {
			console.error('Error registering push token:', error);
		}
	}, []);

	const getPushToken = useCallback(async (): Promise<string | null> => {
		try {
			const { status } = await Notifications.getPermissionsAsync();
			if (status !== 'granted') {
				return null;
			}

			const tokenData = await Notifications.getExpoPushTokenAsync();
			return tokenData.data;
		} catch (error) {
			console.error('Error getting push token:', error);
			return null;
		}
	}, []);

	const checkAndUpdatePermissionStatus = useCallback(async () => {
		const { status, canAskAgain, granted } = await Notifications.getPermissionsAsync();
		const wasJustGranted = !previousGrantedStatus.current && granted;

		setPushPermissionStatus({ granted, canAskAgain, status });

		// If user just enabled notifications, get and register the push token
		if (wasJustGranted) {
			const token = await getPushToken();
			if (token) {
				await registerPushToken(token);
			}
		}

		previousGrantedStatus.current = granted;
	}, [getPushToken, registerPushToken]);

	useEffect(() => {
		if (!isAuthenticated) {
			return;
		}

		// Check permission status on mount
		checkAndUpdatePermissionStatus();

		// Handle cold start - check if app was opened from a notification
		const handleColdStart = () => {
			try {
				const lastNotificationResponse = Notifications.getLastNotificationResponse();
				if (lastNotificationResponse) {
					const data = lastNotificationResponse.notification.request.content.data;

					if (!isValidNotificationPayload(data) || !validateRequiredFields(data)) {
						return;
					}

					handleNotificationRoute(data);
				}
			} catch (error) {
				console.error('Error handling cold start notification:', error);
			}
		};

		handleColdStart();

		// Listen for notifications received while app is in foreground
		const notificationReceivedSubscription = Notifications.addNotificationReceivedListener((notification) => {
			console.log('Notification received:', notification);
		});

		// Listen for user tapping on notifications
		const notificationResponseSubscription = Notifications.addNotificationResponseReceivedListener(
			(response) => {
				const data = response.notification.request.content.data;

				if (data.type === 'photo_prompt' && data.eventId && data.photoPromptId) {
					navigation.navigate('Main', {
						screen: 'FeedTab',
						params: {
							screen: 'EventDetails',
							params: { eventId: data.eventId as string },
						},
					});
					return;
				}

				if (!isValidNotificationPayload(data) || !validateRequiredFields(data)) {
					navigation.navigate('Main', {
						screen: 'FeedTab',
						params: { screen: 'Notifications' },
					});
					return;
				}

				handleNotificationRoute(data);
			},
		);

		// Listen for app state changes to refresh permission status
		const appStateSubscription = AppState.addEventListener('change', (nextAppState) => {
			if (nextAppState === 'active') {
				checkAndUpdatePermissionStatus();
			}
		});

		return () => {
			notificationReceivedSubscription.remove();
			notificationResponseSubscription.remove();
			appStateSubscription.remove();
		};
	}, [isAuthenticated, checkAndUpdatePermissionStatus, handleNotificationRoute, navigation]);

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

	const requestPushPermission = useCallback(async (): Promise<{ granted: boolean; token?: string }> => {
		try {
			// Request permission
			const { status, canAskAgain, granted } = await Notifications.requestPermissionsAsync();

			// Update permission status
			setPushPermissionStatus({ granted, canAskAgain, status });

			if (!granted) {
				return { granted: false };
			}

			// Get push token if permission granted
			const token = await getPushToken();

			if (token) {
				await registerPushToken(token);
			}

			return { granted: true, token: token || undefined };
		} catch (error) {
			console.error('Error requesting push permission:', error);
			return { granted: false };
		}
	}, [getPushToken, registerPushToken]);

	const contextValue = useMemo(
		(): NotificationContextValue => ({
			notifications,
			showSnackbar,
			showNotification,
			hideNotification,
			hideAll,
			pushPermissionStatus,
			requestPushPermission,
		}),
		[notifications, hideNotification, hideAll, pushPermissionStatus, requestPushPermission, getPushToken],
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

export type { NotificationItem, NotificationOptions, NotificationPosition };
