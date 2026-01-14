import { createStackNavigator } from '@react-navigation/stack';
import { ProfileStackParamList, StackScreenOptions } from './types';
import Header from '@src/components/Header';
import ProfileScreen from '@screens/Profile/ProfileScreen';
import SettingsScreen from '@screens/Settings/SettingsScreen';
import LegalScreen from '@screens/Settings/LegalScreen';
import { useAuth } from '@src/contexts/AuthContext';

const ProfileStack = createStackNavigator<ProfileStackParamList>();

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
						showNotifications: false,
					} as Partial<StackScreenOptions>
				}
			/>
			<ProfileStack.Screen
				name="Legal"
				component={LegalScreen}
				options={
					{
						title: 'Terms & Privacy',
						showNotifications: false,
					} as Partial<StackScreenOptions>
				}
			/>
		</ProfileStack.Navigator>
	);
}
