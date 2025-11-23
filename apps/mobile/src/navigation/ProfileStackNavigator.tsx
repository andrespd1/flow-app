import { createStackNavigator } from '@react-navigation/stack';
import { ProfileStackParamList, StackScreenOptions } from './types';
import Header from '@src/components/Header';
import { View } from 'react-native';
import { Text } from '@src/components';

const Stack = createStackNavigator<ProfileStackParamList>();

// Placeholder components until actual screens are implemented
const ProfileRootScreen = () => (
	<View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
		<Text size="2xl" weight="bold">
			Profile Screen
		</Text>
		<Text size="lg">Coming soon...</Text>
	</View>
);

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
