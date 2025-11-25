import { createStackNavigator } from '@react-navigation/stack';
import { AuthStackParamList } from './types';
import WelcomeScreen from '@screens/Welcome/WelcomeScreen';
import AuthScreen from '@screens/Auth/AuthScreen';
import ValidateOtpScreen from '@screens/ValidateOtp/ValidateOtpScreen';
import CompleteProfileScreen from '@screens/CompleteProfile/CompleteProfileScreen';
import TermsConditionsScreen from '@screens/TermsConditions/TermsConditionsScreen';

const Stack = createStackNavigator<AuthStackParamList>();

export function AuthStackNavigator() {
	return (
		<Stack.Navigator
			screenOptions={{
				headerShown: false,
			}}
		>
			<Stack.Screen name="Welcome" component={WelcomeScreen} />
			<Stack.Screen name="UserAuth" component={AuthScreen} />
			<Stack.Screen name="ValidateOtp" component={ValidateOtpScreen} />
			<Stack.Screen name="CompleteProfile" component={CompleteProfileScreen} />
			<Stack.Screen name="TermsConditions" component={TermsConditionsScreen} />
		</Stack.Navigator>
	);
}
