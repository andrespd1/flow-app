module.exports = {
	expo: {
		name: 'Flow',
		slug: 'flow-app',
		version: '0.26.0',
		updates: {
			url: 'https://u.expo.dev/f29367ee-fbe9-4db9-8e4d-f9106ae4cc7d',
		},
		runtimeVersion: {
			policy: 'appVersion',
		},
		extra: {
			eas: {
				projectId: 'f29367ee-fbe9-4db9-8e4d-f9106ae4cc7d',
			},
			// API URL from environment (used in production/preview builds)
			apiUrl: process.env.API_URL || null,
			// Sentry DSN from environment
			sentryDsn: process.env.SENTRY_DSN || null,
			// Mixpanel token from environment
			mixpanelToken: process.env.MIXPANEL_TOKEN || null,
		},
		owner: 'flow-app',
		orientation: 'portrait',
		icon: './assets/icon.png',
		userInterfaceStyle: 'dark',
		newArchEnabled: true,
		splash: {
			image: './assets/splash-icon.png',
			resizeMode: 'contain',
			backgroundColor: '#1E1E1E',
		},
		ios: {
			supportsTablet: false,
			infoPlist: {
				NSPhotoLibraryUsageDescription:
					'This app needs access to your photo library to upload profile pictures.',
				ITSAppUsesNonExemptEncryption: false,
			},
			config: {
				googleMapsApiKey: process.env.GCP_MAPS_API_KEY,
			},
			bundleIdentifier: 'com.floweventsapp.flow',
		},
		android: {
			adaptiveIcon: {
				foregroundImage: './assets/adaptive-icon.png',
				backgroundColor: '#FFFFFF',
			},
			edgeToEdgeEnabled: true,
			permissions: ['READ_EXTERNAL_STORAGE', 'READ_MEDIA_IMAGES'],
			config: {
				googleMaps: {
					apiKey: process.env.GCP_MAPS_API_KEY,
				},
			},
			package: 'com.floweventsapp.flow',
			googleServicesFile: './google-services.json',
		},
		plugins: [
			[
				'expo-secure-store',
				{
					configureAndroidBackup: true,
					faceIDPermission: 'Allow $(PRODUCT_NAME) to access your Face ID biometric data.',
				},
			],
			'expo-font',
			'expo-localization',
			[
				'expo-notifications',
				{
					icon: './assets/notification-icon.png',
					color: '#ffffff',
					sounds: ['./assets/notification.wav'],
				},
			],
			[
				'@sentry/react-native/expo',
				{
					url: 'https://sentry.io/',
					project: 'react-native',
					organization: 'flow-app',
				},
			],
		],
	},
};
