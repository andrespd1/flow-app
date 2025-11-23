import { BottomTabBarProps, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from './types';
import { FeedStackNavigator } from './FeedStackNavigator';
import { CreateStackNavigator } from './CreateStackNavigator';
import { ProfileStackNavigator } from './ProfileStackNavigator';
import Navbar from '@src/components/Navbar';

const Tab = createBottomTabNavigator<MainTabParamList>();

const Wrapper = (props: BottomTabBarProps) => <Navbar {...props} />;

/**
 * Main Tab Navigator
 *
 */
export function MainTabNavigator() {
	return (
		<Tab.Navigator
			tabBar={Wrapper}
			screenOptions={{
				headerShown: false,
			}}
		>
			<Tab.Screen name="FeedTab" component={FeedStackNavigator} />
			<Tab.Screen name="CreateTab" component={CreateStackNavigator} />
			<Tab.Screen name="ProfileTab" component={ProfileStackNavigator} />
		</Tab.Navigator>
	);
}
