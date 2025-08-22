import { createStackNavigator } from '@react-navigation/stack';
import WelcomeScreen from '@screens/Welcome/WelcomeScreen';
import AuthScreen from '@screens/Auth/AuthScreen';
import ValidateOtpScreen from '@src/screens/ValidateOtp/ValidateOtpScreen';
import CompleteProfileScreen from '@src/screens/CompleteProfile/CompleteProfileScreen';
import TermsConditionsScreen from '@src/screens/TermsConditions/TermsConditionsScreen';

// Define your navigation params
export type RootStackParamList = {
	Welcome: undefined;
	Auth: undefined;
	ValidateOtp: { phoneNumber: { raw: string; formatted: string } } | undefined;
	CompleteProfile: undefined;
	TermsConditions: undefined;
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
			<Stack.Screen name="CompleteProfile" component={CompleteProfileScreen} />
			<Stack.Screen name="TermsConditions" component={TermsConditionsScreen} />
		</Stack.Navigator>
	);
}
