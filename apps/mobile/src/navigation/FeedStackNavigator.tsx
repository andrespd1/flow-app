import { createStackNavigator } from '@react-navigation/stack';
import { FeedStackParamList, StackScreenOptions } from './types';
import Header from '@src/components/Header';
import FeedScreen from '@screens/Feed/FeedScreen';
import EventDetailsScreen from '@screens/EventDetails/EventDetailsScreen';
import { NotificationsScreen } from '@screens/NotificationsScreen/NotificationsScreen';

const Stack = createStackNavigator<FeedStackParamList>();

export function FeedStackNavigator() {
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
						title: 'Feed',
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
						title: 'Notifications',
						showBack: true,
						showNotifications: false,
					} as Partial<StackScreenOptions>
				}
			/>
		</Stack.Navigator>
	);
}
