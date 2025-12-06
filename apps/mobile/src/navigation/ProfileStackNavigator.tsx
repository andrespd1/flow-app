import { createStackNavigator } from '@react-navigation/stack';
import { ProfileStackParamList, StackScreenOptions } from './types';
import Header from '@src/components/Header';
import { Button, Text } from '@src/components';
import ProfileScreen from '@screens/Profile/ProfileScreen';
import { useAuth } from '@src/contexts/AuthContext';
import * as SecureStore from 'expo-secure-store';
import { JWT_TOKEN_KEY } from '@src/constants';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { View } from 'react-native';

const ProfileStack = createStackNavigator<ProfileStackParamList>();

// Placeholder components until actual screens are implemented

const SettingsScreen = () => {
	const navigation = useNavigation();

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
		</View>
	);
};

export function ProfileStackNavigator() {
	const { user } = useAuth();

	return (
		<ProfileStack.Navigator
			screenOptions={{
				headerShown: true,
				header: Header,
			}}
		>
			<ProfileStack.Screen
				name="ProfileRoot"
				component={ProfileScreen}
				options={
					{
						title: `@${user?.username}`,
						showBack: false,
					} as Partial<StackScreenOptions>
				}
			/>
			<ProfileStack.Screen
				name="Settings"
				component={SettingsScreen}
				options={
					{
						title: 'Settings',
					} as Partial<StackScreenOptions>
				}
			/>
		</ProfileStack.Navigator>
	);
}
