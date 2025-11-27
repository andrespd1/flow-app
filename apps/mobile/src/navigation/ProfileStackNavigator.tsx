import { createStackNavigator, StackNavigationProp } from '@react-navigation/stack';
import { ProfileStackParamList, StackScreenOptions, RootStackParamList } from './types';
import Header from '@src/components/Header';
import { View } from 'react-native';
import { Button, Text } from '@src/components';
import * as SecureStore from 'expo-secure-store';
import { JWT_TOKEN_KEY } from '@src/constants';
import { CommonActions, useNavigation } from '@react-navigation/native';

const Stack = createStackNavigator<ProfileStackParamList>();

// Placeholder components until actual screens are implemented
const ProfileRootScreen = () => {
	const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

	const handleLogout = async () => {
		await SecureStore.deleteItemAsync(JWT_TOKEN_KEY);
		navigation.dispatch(
			CommonActions.reset({
				index: 0,
				routes: [{ name: 'Auth', params: { screen: 'Welcome' } }],
			}),
		);
	};

	return (
		<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
			<Text size="2xl" weight="bold">
				<Button onPress={handleLogout} icon={{ name: 'exit-outline' }} iconDirection="left">
					Log out
				</Button>
			</Text>
			{/* <Text size="lg">Coming soon...</Text> */}
		</View>
	);
};

const SettingsScreen = () => (
	<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
		<Text size="2xl" weight="bold">
			Settings Screen
		</Text>
		<Text size="lg">Coming soon...</Text>
	</View>
);

export function ProfileStackNavigator() {
	return (
		<Stack.Navigator
			screenOptions={{
				headerShown: true,
				header: Header,
			}}
		>
			<Stack.Screen
				name="ProfileRoot"
				component={ProfileRootScreen}
				options={
					{
						title: 'Profile',
						showBack: false,
					} as Partial<StackScreenOptions>
				}
			/>
			<Stack.Screen
				name="Settings"
				component={SettingsScreen}
				options={
					{
						title: 'Settings',
					} as Partial<StackScreenOptions>
				}
			/>
		</Stack.Navigator>
	);
}
