import { useState, useEffect } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import * as SecureStore from 'expo-secure-store';
import { JWT_TOKEN_KEY } from '@src/constants';
import WelcomeScreen from '@screens/Welcome/WelcomeScreen';
import AuthScreen from '@screens/Auth/AuthScreen';
import ValidateOtpScreen from '@src/screens/ValidateOtp/ValidateOtpScreen';
import CompleteProfileScreen from '@src/screens/CompleteProfile/CompleteProfileScreen';
import TermsConditionsScreen from '@src/screens/TermsConditions/TermsConditionsScreen';
import FeedScreen from '@src/screens/Feed/FeedScreen';
import CreateEventScreen from '@src/screens/CreateEvent/CreateEventScreen';
import EventDetailsScreen from '@src/screens/EventDetails/EventDetailsScreen';

// Define your navigation params
export type RootStackParamList = {
	Welcome: undefined;
	Auth: undefined;
	ValidateOtp: { phoneNumber: { raw: string; formatted: string } } | undefined;
	CompleteProfile: undefined;
	TermsConditions: undefined;
	Feed: undefined;
	CreateEvent: undefined;
	EventDetails: { eventId: string };
};

const Stack = createStackNavigator<RootStackParamList>();

export function AppNavigator() {
	const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList>('Welcome');
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const checkAuthToken = async () => {
			try {
				const token = await SecureStore.getItemAsync(JWT_TOKEN_KEY);
				setInitialRoute(token ? 'Feed' : 'Welcome');
			} catch (error) {
				console.error('Error checking auth token:', error);
				setInitialRoute('Welcome');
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
				headerShown: false, // Hide headers for cleaner look
			}}
		>
			<Stack.Screen name="Welcome" component={WelcomeScreen} />
			<Stack.Screen name="Auth" component={AuthScreen} />
			<Stack.Screen name="ValidateOtp" component={ValidateOtpScreen} />
			<Stack.Screen name="CompleteProfile" component={CompleteProfileScreen} />
			<Stack.Screen name="TermsConditions" component={TermsConditionsScreen} />
			<Stack.Screen name="Feed" component={FeedScreen} />
			<Stack.Screen name="CreateEvent" component={CreateEventScreen} />
			<Stack.Screen name="EventDetails" component={EventDetailsScreen} />
		</Stack.Navigator>
	);
}
