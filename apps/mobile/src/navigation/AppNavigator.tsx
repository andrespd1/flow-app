import { createStackNavigator } from '@react-navigation/stack';
import { AuthStackNavigator } from './AuthStackNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { CameraStackNavigator } from './CameraStackNavigator';

import type { RootStackParamList } from './types';
import { useAuth } from '@src/contexts/AuthContext';

const Stack = createStackNavigator<RootStackParamList>();

export function AppNavigator() {
	const { isLoading, isAuthenticated } = useAuth();
	if (isLoading) return null;
	return (
		<Stack.Navigator
			screenOptions={{
				headerShown: false,
			}}
			initialRouteName={isAuthenticated ? 'Main' : 'Auth'}
		>
			<Stack.Screen name="Auth" component={AuthStackNavigator} />
			<Stack.Screen name="Main" component={MainTabNavigator} />
			<Stack.Screen name="CameraStack" component={CameraStackNavigator} />
		</Stack.Navigator>
	);
}
