import { createStackNavigator } from '@react-navigation/stack';
import { CreateStackParamList, StackScreenOptions } from './types';
import Header from '@src/components/Header';
import CreateEventScreen from '@screens/CreateEvent/CreateEventScreen';

const Stack = createStackNavigator<CreateStackParamList>();

export function CreateStackNavigator() {
	return (
		<Stack.Navigator
			screenOptions={{
				headerShown: true,
				header: Header,
			}}
		>
			<Stack.Screen
				name="CreateRoot"
				component={CreateEventScreen}
				options={
					{
						title: 'Create event',
						showBack: true,
						back: { icon: 'close' },
						showNotifications: false,
					} as Partial<StackScreenOptions>
				}
			/>
		</Stack.Navigator>
	);
}
