import { useRef, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, Platform, Linking } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigation, useRoute, RouteProp, useIsFocused } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CameraStackParamList } from '@src/navigation/types';
import { useTheme } from '@src/theme';
import { PermissionDeniedView, CameraControls, CaptureOverlay, PromptCard } from './components';
import { useDualCameraCapture } from './hooks/useDualCameraCapture';

type CameraScreenRouteProp = RouteProp<CameraStackParamList, 'Camera'>;
type CameraScreenNavigationProp = StackNavigationProp<CameraStackParamList, 'Camera'>;

interface CapturedPhotos {
	backPhoto: string;
	frontPhoto: string;
}

const CameraScreen = () => {
	const { theme } = useTheme();
	const navigation = useNavigation<CameraScreenNavigationProp>();
	const route = useRoute<CameraScreenRouteProp>();
	const isFocused = useIsFocused();
	const { eventId, eventDetails, promptId, promptTitle } = route.params;

	const cameraRef = useRef<CameraView>(null);
	const [permission, requestPermission] = useCameraPermissions();

	const handleCaptureComplete = useCallback(
		(_photos: CapturedPhotos) => {
			navigation.navigate('PhotoPreview', {
				eventId,
				photos: _photos,
				promptId,
				promptTitle,
				eventDetails,
			});
		},
		[navigation, promptId, promptTitle, eventDetails],
	);

	const { facing, isCameraReady, isCapturing, capturePhotos, toggleCamera, handleCameraReady } =
		useDualCameraCapture(cameraRef, handleCaptureComplete);

	const handleOpenSettings = useCallback(async () => {
		await Linking.openSettings();
	}, []);

	const handleGoBack = useCallback(() => {
		navigation.goBack();
	}, [navigation]);

	if (!permission) {
		return (
			<View style={[styles.container, { backgroundColor: theme.colors.background }]}>
				<ActivityIndicator size="large" color={theme.colors.primary} />
			</View>
		);
	}

	if (!permission.granted) {
		return (
			<View style={styles.container}>
				<PermissionDeniedView
					canAskAgain={permission.canAskAgain}
					onRequestPermission={requestPermission}
					onOpenSettings={handleOpenSettings}
					onCancel={handleGoBack}
				/>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			{isFocused && (
				<CameraView
					ref={cameraRef}
					style={styles.camera}
					facing={facing}
					onCameraReady={handleCameraReady}
					key={facing}
				/>
			)}

			<PromptCard promptTitle={promptTitle} />

			<CameraControls
				onClose={handleGoBack}
				onCapture={capturePhotos}
				onToggleCamera={toggleCamera}
				isCameraReady={isCameraReady}
				isCapturing={isCapturing}
				captureButton={
					isCapturing ? (
						<ActivityIndicator
							size="large"
							color={theme.colors.textOnBackground}
							style={{
								marginTop: Platform.OS === 'ios' ? 3 : 0,
								marginLeft: Platform.OS === 'ios' ? 3 : 0,
							}}
						/>
					) : (
						<View style={[styles.captureButtonInner, { backgroundColor: theme.colors.textOnBackground }]} />
					)
				}
			/>

			{isCapturing && <CaptureOverlay facing={facing} />}
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		alignItems: 'center',
	},
	camera: {
		width: '100%',
		height: '100%',
	},
	captureButtonInner: {
		width: 60,
		height: 60,
		borderRadius: 30,
	},
});

export default CameraScreen;
