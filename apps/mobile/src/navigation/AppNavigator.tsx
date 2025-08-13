import { createStackNavigator } from '@react-navigation/stack';
import WelcomeScreen from '@screens/Welcome/WelcomeScreen';
import AuthScreen from '@screens/Auth/AuthScreen';

// Define your navigation params
export type RootStackParamList = {
	Welcome: undefined;
	Auth: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export function AppNavigator() {
	return (
		<Stack.Navigator
			initialRouteName="Welcome"
			screenOptions={{
				headerShown: false, // Hide headers for cleaner look
			}}
		>
			<Stack.Screen name="Welcome" component={WelcomeScreen} />
			<Stack.Screen name="Auth" component={AuthScreen} />
		</Stack.Navigator>
	);
}
