import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { CameraType } from 'expo-camera';
import { useIntl } from 'react-intl';
import { Text } from '@src/components';
import { useTheme } from '@src/theme';
import { cameraScreenMessages } from '../cameraScreenMessages';

interface CaptureOverlayProps {
	facing: CameraType;
}

export const CaptureOverlay = ({ facing }: CaptureOverlayProps) => {
	const { theme } = useTheme();
	const intl = useIntl();

	const message =
		facing === 'back'
			? intl.formatMessage(cameraScreenMessages.capturingBack)
			: intl.formatMessage(cameraScreenMessages.capturingFront);

	return (
		<View style={styles.overlay}>
			<ActivityIndicator size="large" color={theme.colors.textOnBackground} />
			<Text
				size="md"
				weight="semibold"
				style={{ color: theme.colors.textOnBackground, marginTop: 16, textAlign: 'center' }}
			>
				{message}
			</Text>
		</View>
	);
};

const styles = StyleSheet.create({
	overlay: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		backgroundColor: 'rgba(0, 0, 0, 0.7)',
		justifyContent: 'center',
		alignItems: 'center',
	},
});
