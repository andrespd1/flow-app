import { createStackNavigator } from '@react-navigation/stack';
import { FeedStackParamList, StackScreenOptions } from './types';
import Header from '@src/components/Header';
import FeedScreen from '@screens/Feed/FeedScreen';
import EventDetailsScreen from '@screens/EventDetails/EventDetailsScreen';
import { NotificationsScreen } from '@screens/NotificationsScreen/NotificationsScreen';
import EditEventScreen from '@src/screens/EditEvent/EditEventScreen';
import { defineMessages, useIntl } from 'react-intl';

const Stack = createStackNavigator<FeedStackParamList>();

const SCOPE = 'flow.navigation.Feed';
const messages = defineMessages({
	feedTitle: {
		id: `${SCOPE}.feed.title`,
		defaultMessage: 'Feed',
	},
	notificationsTitle: {
		id: `${SCOPE}.notifications.title`,
		defaultMessage: 'Notifications',
	},
	editEventTitle: {
		id: `${SCOPE}.editEvent.title`,
		defaultMessage: 'Edit event',
	},
});

export function FeedStackNavigator() {
	const { formatMessage } = useIntl();
	return (
		<Stack.Navigator
			screenOptions={{
				headerShown: true,
				header: Header,
			}}
		>
			<Stack.Screen
				name="FeedRoot"
				component={FeedScreen}
				options={
					{
						title: formatMessage(messages.feedTitle),
						showBack: false,
					} as Partial<StackScreenOptions>
				}
			/>
			<Stack.Screen name="EventDetails" component={EventDetailsScreen} />
			<Stack.Screen
				name="Notifications"
				component={NotificationsScreen}
				options={
					{
						title: formatMessage(messages.notificationsTitle),
						showBack: true,
						showNotifications: false,
					} as Partial<StackScreenOptions>
				}
			/>
			<Stack.Screen
				name="EditEvent"
				component={EditEventScreen}
				options={
					{
						title: formatMessage(messages.editEventTitle),
						showBack: true,
						showNotifications: false,
					} as Partial<StackScreenOptions>
				}
			/>
		</Stack.Navigator>
	);
}
