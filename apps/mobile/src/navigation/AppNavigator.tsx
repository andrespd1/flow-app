import { useState, useEffect } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import * as SecureStore from 'expo-secure-store';
import { JWT_TOKEN_KEY } from '@src/constants';
import { AuthStackNavigator } from './AuthStackNavigator';
import { MainTabNavigator } from './MainTabNavigator';

import type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();

export function AppNavigator() {
	const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList>('Auth');
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const checkAuthToken = async () => {
			try {
				const token = await SecureStore.getItemAsync(JWT_TOKEN_KEY);
				setInitialRoute(token ? 'Main' : 'Auth');
			} catch (error) {
				console.error('Error checking auth token:', error);
				setInitialRoute('Auth');
			} finally {
				setIsLoading(false);
			}
		};

		checkAuthToken();
	}, []);

	if (isLoading) {
		return null;
	}

	return (
		<Stack.Navigator
			initialRouteName={initialRoute}
			screenOptions={{
				headerShown: false,
			}}
		>
			<Stack.Screen name="Auth" component={AuthStackNavigator} />
			<Stack.Screen name="Main" component={MainTabNavigator} />
		</Stack.Navigator>
	);
}
