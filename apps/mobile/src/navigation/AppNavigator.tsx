import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '@src/contexts/AuthContext';
import { AuthStackNavigator } from './AuthStackNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { CameraStackNavigator } from './CameraStackNavigator';

import type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();

export function AppNavigator() {
	const { user, isAuthenticated, isLoading } = useAuth();

	if (isLoading) {
		return null;
	}

	const isProfileIncomplete = user && (!user.isProfileComplete || !user.hasAcceptedTerms);
	const shouldShowAuth = !isAuthenticated || isProfileIncomplete;

	return (
		<Stack.Navigator
			screenOptions={{
				headerShown: false,
			}}
		>
			{shouldShowAuth ? (
				<Stack.Screen name="Auth" component={AuthStackNavigator} />
			) : (
				<>
					<Stack.Screen name="Main" component={MainTabNavigator} />
					<Stack.Screen name="CameraStack" component={CameraStackNavigator} />
				</>
			)}
		</Stack.Navigator>
	);
}
