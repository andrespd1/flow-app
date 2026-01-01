import * as Sentry from '@sentry/react-native';
import * as ImagePicker from 'expo-image-picker';
import Constants from 'expo-constants';
import { BASE_COLORS } from '@src/theme/colors';

// Sentry feedback theme colors
const SENTRY_THEME_DARK = {
	background: BASE_COLORS.neutral700,
	foreground: BASE_COLORS.white,
	accentBackground: BASE_COLORS.primary500,
	accentForeground: BASE_COLORS.white,
	border: BASE_COLORS.neutral500,
};

export const sentryConfig: Sentry.ReactNativeOptions = {
	dsn: Constants.expoConfig?.extra?.sentryDsn || '',

	sendDefaultPii: true,

	enableLogs: true,

	replaysSessionSampleRate: 0.05,
	replaysOnErrorSampleRate: 1,
	integrations: [
		Sentry.mobileReplayIntegration(),
		Sentry.feedbackIntegration({
			enableScreenshot: true,
			showEmail: false,
			colorScheme: 'dark',
			themeDark: SENTRY_THEME_DARK,
			onAddScreenshot: (addScreenshot) => {
				(async () => {
					try {
						const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

						if (!permissionResult.granted) {
							return;
						}

						const result = await ImagePicker.launchImageLibraryAsync({
							mediaTypes: ['images'],
							allowsEditing: false,
							allowsMultipleSelection: false,
							quality: 0.8,
						});

						if (!result.canceled && result.assets[0]) {
							addScreenshot(result.assets[0].uri);
						}
					} catch (error) {
						Sentry.captureException(error);
					}
				})();
			},
		}),
	],
};
