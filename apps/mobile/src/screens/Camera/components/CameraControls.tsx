import { View, StyleSheet, Pressable } from 'react-native';
import { Icon } from '@src/components';
import { useTheme } from '@src/theme';

interface CameraControlsProps {
	onClose: () => void;
	onCapture: () => void;
	onToggleCamera: () => void;
	isCameraReady: boolean;
	isCapturing: boolean;
	captureButton: React.ReactNode;
}

export const CameraControls = ({
	onClose,
	onCapture,
	onToggleCamera,
	isCameraReady,
	isCapturing,
	captureButton,
}: CameraControlsProps) => {
	const { theme } = useTheme();

	return (
		<View style={styles.container}>
			<Pressable
				onPress={onClose}
				style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.7 }]}
				disabled={isCapturing}
				accessibilityLabel="Close camera"
				accessibilityRole="button"
			>
				<Icon name="close" size="lg" color={theme.colors.textOnBackground} />
			</Pressable>

			<Pressable
				onPress={onCapture}
				disabled={!isCameraReady || isCapturing}
				style={({ pressed }) => [
					styles.captureButton,
					!isCameraReady && { opacity: 0.5 },
					pressed && isCameraReady && { transform: [{ scale: 0.95 }] },
				]}
				accessibilityLabel="Capture photos"
				accessibilityRole="button"
				accessibilityState={{ disabled: !isCameraReady || isCapturing }}
			>
				{captureButton}
			</Pressable>

			<Pressable
				onPress={onToggleCamera}
				style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.7 }]}
				disabled={isCapturing}
				accessibilityLabel="Flip camera"
				accessibilityRole="button"
			>
				<Icon name="camera-reverse-outline" size="lg" color={theme.colors.textOnBackground} />
			</Pressable>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		position: 'absolute',
		bottom: 0,
		left: 0,
		right: 0,
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingHorizontal: 32,
		paddingBottom: 48,
		paddingTop: 16,
	},
	iconButton: {
		width: 48,
		height: 48,
		borderRadius: 24,
		backgroundColor: 'rgba(0, 0, 0, 0.5)',
		justifyContent: 'center',
		alignItems: 'center',
	},
	captureButton: {
		width: 80,
		height: 80,
		borderRadius: 40,
		backgroundColor: 'rgba(255, 255, 255, 0.3)',
		justifyContent: 'center',
		alignItems: 'center',
		borderWidth: 6,
		borderColor: 'white',
		padding: 0,
	},
});
