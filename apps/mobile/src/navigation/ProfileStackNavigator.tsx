import { createStackNavigator } from '@react-navigation/stack';
import { ProfileStackParamList, StackScreenOptions } from './types';
import Header from '@src/components/Header';
import ProfileScreen from '@screens/Profile/ProfileScreen';
import SettingsScreen from '@screens/Settings/SettingsScreen';
import LegalScreen from '@screens/Settings/LegalScreen';
import { useAuth } from '@src/contexts/AuthContext';
import { defineMessages, useIntl } from 'react-intl';

const ProfileStack = createStackNavigator<ProfileStackParamList>();

const SCOPE = 'flow.navigation.Profile';
const messages = defineMessages({
	settingsTitle: {
		id: `${SCOPE}.settings.title`,
		defaultMessage: 'Settings',
	},
	legalTitle: {
		id: `${SCOPE}.legal.title`,
		defaultMessage: 'Terms & Privacy',
	},
});

export function ProfileStackNavigator() {
	const { user } = useAuth();
	const { formatMessage } = useIntl();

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
						title: formatMessage(messages.settingsTitle),
						showNotifications: false,
					} as Partial<StackScreenOptions>
				}
			/>
			<ProfileStack.Screen
				name="Legal"
				component={LegalScreen}
				options={
					{
						title: formatMessage(messages.legalTitle),
						showNotifications: false,
					} as Partial<StackScreenOptions>
				}
			/>
		</ProfileStack.Navigator>
	);
}
