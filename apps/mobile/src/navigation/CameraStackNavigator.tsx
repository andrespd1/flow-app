import { createStackNavigator } from '@react-navigation/stack';
import { CameraStackParamList } from './types';
import CameraScreen from '@screens/Camera/CameraScreen';
import PhotoPreviewScreen from '@src/screens/PhotoPreview/PhotoPreviewScreen';

const Stack = createStackNavigator<CameraStackParamList>();

export function CameraStackNavigator() {
	return (
		<Stack.Navigator
			screenOptions={{
				headerShown: false,
			}}
		>
			<Stack.Screen name="Camera" component={CameraScreen} />
			<Stack.Screen name="PhotoPreview" component={PhotoPreviewScreen} />
		</Stack.Navigator>
	);
}
