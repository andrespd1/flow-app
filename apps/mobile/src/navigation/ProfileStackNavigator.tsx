import { createStackNavigator } from '@react-navigation/stack';
import { ProfileStackParamList, StackScreenOptions } from './types';
import Header from '@src/components/Header';
import { Text, Stack } from '@src/components';
import ProfileScreen from '@screens/Profile/ProfileScreen';
import { useAuth } from '@src/contexts/AuthContext';

const ProfileStack = createStackNavigator<ProfileStackParamList>();

// Placeholder components until actual screens are implemented

const SettingsScreen = () => (
	<Stack justify="center" align="center" style={{ flex: 1 }}>
		<Text size="2xl" weight="bold">
			Settings Screen
		</Text>
		<Text size="lg">Coming soon...</Text>
	</Stack>
);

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
