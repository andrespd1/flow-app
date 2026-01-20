import { StatusBar } from 'expo-status-bar';
import {
	Inter_400Regular,
	Inter_500Medium,
	Inter_600SemiBold,
	Inter_700Bold,
	useFonts,
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { ThemeProvider, useTheme } from '@src/theme';
import { AppNavigator } from '@src/navigation/AppNavigator';
import { AuthProvider } from '@src/contexts/AuthContext';
import { LanguageProvider } from '@src/contexts/LanguageContext';
import { NotificationProvider } from '@src/contexts/NotificationContext';
import { NotificationStateProvider } from '@src/contexts/NotificationStateContext';
import NotificationRenderer from '@src/components/notifications/NotificationRenderer';
import * as SystemUI from 'expo-system-ui';
import { Text } from './components';
import * as Sentry from '@sentry/react-native';
import { sentryConfig } from '@src/config/sentry';
import { AppState } from 'react-native';
import { photoUploadQueue } from '@src/services/queues';
import { networkManager } from '@src/services/network/networkManager';
import { OfflineIndicator } from '@src/components';
import { analyticsService } from '@src/services/analytics';

Sentry.init(sentryConfig);

SplashScreen.preventAutoHideAsync();

/**
 * AppContent Component
 */
function AppContent() {
	const { theme } = useTheme();

	// Minimal navigation theme - only set what's needed
	const navigationTheme = {
		...DefaultTheme,
		dark: true,
		colors: {
			...DefaultTheme.colors,
			background: theme.colors.background,
		},
	};

	useEffect(() => {
		SystemUI.setBackgroundColorAsync(theme.colors.background);
	}, [theme]);

	// Initialize analytics on app launch
	useEffect(() => {
		analyticsService.initialize().catch((error: unknown) => {
			console.error('Failed to initialize analytics:', error);
		});
	}, []);

	// Initialize network manager and queue processing
	useEffect(() => {
		// Initialize network monitoring
		networkManager.initialize();

		// Subscribe to network changes for queue processing
		const unsubscribeNetwork = networkManager.subscribe(({ isOnline, wasOffline }) => {
			if (isOnline && wasOffline) {
				photoUploadQueue.clearRetryDelays();
				photoUploadQueue.processQueue().catch((error: unknown) => {
					console.error('Queue processing after network change failed:', error);
				});
			}
		});

		// AppState listener - process queue when app becomes active and track app lifecycle
		const appStateSubscription = AppState.addEventListener('change', (nextAppState) => {
			if (nextAppState === 'active') {
				photoUploadQueue.processQueue().catch((error: unknown) => {
					console.error('Queue processing on app active failed:', error);
				});
			} else if (nextAppState === 'background') {
				analyticsService.trackAppBackgrounded().catch((error: unknown) => {
					console.error('Failed to track app backgrounded:', error);
				});
				analyticsService.flush().catch((error: unknown) => {
					console.error('Failed to flush analytics:', error);
				});
			}
		});

		return () => {
			unsubscribeNetwork();
			appStateSubscription.remove();
		};
	}, []);

	return (
		<LanguageProvider>
			<AuthProvider>
				<NavigationContainer theme={navigationTheme} fallback={<Text>Loading...</Text>}>
					<NotificationStateProvider>
						<NotificationProvider>
							<StatusBar style="auto" />
							<AppNavigator />
							<NotificationRenderer />
							<OfflineIndicator />
						</NotificationProvider>
					</NotificationStateProvider>
				</NavigationContainer>
			</AuthProvider>
		</LanguageProvider>
	);
}

export default Sentry.wrap(function App() {
	const [fontsLoaded] = useFonts({
		Inter_400Regular,
		Inter_500Medium,
		Inter_600SemiBold,
		Inter_700Bold,
	});

	useEffect(() => {
		if (fontsLoaded) {
			SplashScreen.hideAsync();
		}
	}, [fontsLoaded]);

	if (!fontsLoaded) {
		return null;
	}

	return (
		<SafeAreaProvider>
			<ThemeProvider>
				<AppContent />
			</ThemeProvider>
		</SafeAreaProvider>
	);
});
