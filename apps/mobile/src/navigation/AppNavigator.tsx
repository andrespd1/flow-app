import { createStackNavigator } from '@react-navigation/stack';
import { AuthStackNavigator } from './AuthStackNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import { CameraStackNavigator } from './CameraStackNavigator';

import type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();

export function AppNavigator() {
	return (
		<Stack.Navigator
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
