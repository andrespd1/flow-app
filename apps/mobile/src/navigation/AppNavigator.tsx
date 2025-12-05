import { useState, useEffect } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '@src/contexts/AuthContext';
import { userService } from '@src/services';
import { AuthStackNavigator } from './AuthStackNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { CameraStackNavigator } from './CameraStackNavigator';

import type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();

export function AppNavigator() {
	const { token, setUser, logout, isLoading: authLoading } = useAuth();
	const [isValidating, setIsValidating] = useState(true);
	const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList>('Auth');

	useEffect(() => {
		const validateToken = async () => {
			if (!token) {
				setIsValidating(false);
				setInitialRoute('Auth');
				return;
			}

			try {
				const response = await userService.getCurrentUser();
				if (response.success && response.user) {
					setUser(response.user);
					if (response.user.isProfileComplete && response.user.hasAcceptedTerms) {
						setInitialRoute('Main');
					} else {
						setInitialRoute('Auth');
					}
				} else {
					await logout();
					setInitialRoute('Auth');
				}
			} catch (error) {
				console.error('Error validating token:', error);
				await logout();
				setInitialRoute('Auth');
			} finally {
				setIsValidating(false);
			}
		};

		if (!authLoading) {
			validateToken();
		}
	}, [token, authLoading, setUser, logout]);

	if (authLoading || isValidating) {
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
			<Stack.Screen name="CameraStack" component={CameraStackNavigator} />
		</Stack.Navigator>
	);
}
