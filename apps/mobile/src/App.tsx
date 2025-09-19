import { StatusBar } from 'expo-status-bar';
import {
	Inter_400Regular,
	Inter_500Medium,
	Inter_600SemiBold,
	Inter_700Bold,
	useFonts,
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { IntlProvider } from 'react-intl';
import { ThemeProvider, useTheme } from '@src/theme';
import { AppNavigator, RootStackParamList } from '@src/navigation/AppNavigator';
import { NotificationProvider } from '@src/contexts/NotificationContext';
import NotificationRenderer from '@src/components/notifications/NotificationRenderer';
import * as SystemUI from 'expo-system-ui';
import LayoutProvider from './contexts/LayoutContext';
import { Text } from './components';

SplashScreen.preventAutoHideAsync();

// Component that uses theme for NavigationContainer
function AppContent() {
	const { theme } = useTheme();
	const [currentRoute, setCurrentRoute] = useState<keyof RootStackParamList | null>(null);
	const [previousRoute, setPreviousRoute] = useState<keyof RootStackParamList | null>(null);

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

	// Simple navigation state change handler
	const handleNavigationStateChange = (state: any) => {
		if (state) {
			const currentRoute = state.routes[state.index];
			if (currentRoute) {
				setCurrentRoute(currentRoute.name as keyof RootStackParamList);
			}
			if (state.index > 0) {
				const previousRoute = state.routes[state.index - 1];
				if (previousRoute) {
					setPreviousRoute(previousRoute.name as keyof RootStackParamList);
				}
			}
		}
	};

	return (
		<NavigationContainer
			theme={navigationTheme}
			onStateChange={handleNavigationStateChange}
			fallback={<Text>Loading...</Text>}
		>
			<IntlProvider locale="en" messages={{}}>
				<NotificationProvider>
					<StatusBar style="auto" />
					<LayoutProvider currentRoute={currentRoute} previousRoute={previousRoute}>
						<AppNavigator />
					</LayoutProvider>
					<NotificationRenderer />
				</NotificationProvider>
			</IntlProvider>
		</NavigationContainer>
	);
}

export default function App() {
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
}
