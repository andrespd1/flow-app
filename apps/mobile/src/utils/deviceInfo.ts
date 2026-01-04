import * as Application from 'expo-application';
import { Platform } from 'react-native';

/**
 * Gets a unique device identifier for this app installation.
 * This ID persists across app updates but resets when the app is reinstalled.
 * @returns Device ID string or null if unable to retrieve
 */
export const getDeviceId = async (): Promise<string | null> => {
	try {
		if (Platform.OS === 'android') {
			return Application.getAndroidId();
		} else if (Platform.OS === 'ios') {
			return await Application.getIosIdForVendorAsync();
		}
		return null;
	} catch (error) {
		console.error('Error getting device ID:', error);
		return null;
	}
};
