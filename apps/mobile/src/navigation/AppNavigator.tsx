import { createStackNavigator } from '@react-navigation/stack';
import WelcomeScreen from '@screens/Welcome/WelcomeScreen';
import AuthScreen from '@screens/Auth/AuthScreen';
import ValidateOtpScreen from '@src/screens/ValidateOtp/ValidateOtpScreen';

// Define your navigation params
export type RootStackParamList = {
	Welcome: undefined;
	Auth: undefined;
	ValidateOtp: { phoneNumber: { raw: string; formatted: string } } | undefined;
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
			<Stack.Screen name="ValidateOtp" component={ValidateOtpScreen} />
		</Stack.Navigator>
	);
}
