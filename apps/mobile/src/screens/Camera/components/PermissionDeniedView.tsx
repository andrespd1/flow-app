import { View, StyleSheet } from 'react-native';
import { useIntl } from 'react-intl';
import { Button, Text } from '@src/components';
import { useTheme } from '@src/theme';
import { cameraScreenMessages } from '../cameraScreenMessages';

interface PermissionDeniedViewProps {
	canAskAgain: boolean;
	onRequestPermission: () => void;
	onOpenSettings: () => void;
	onCancel: () => void;
}

export const PermissionDeniedView = ({
	canAskAgain,
	onRequestPermission,
	onOpenSettings,
	onCancel,
}: PermissionDeniedViewProps) => {
	const { theme } = useTheme();
	const intl = useIntl();

	return (
		<View style={styles.overlay}>
			<Text
				size="xl"
				weight="bold"
				style={{ color: theme.colors.textOnBackground, marginTop: 24, textAlign: 'center' }}
			>
				{intl.formatMessage(cameraScreenMessages.permissionDenied)}
			</Text>

			<Text
				size="md"
				style={{
					color: theme.colors.textSecondary,
					marginTop: 12,
					textAlign: 'center',
					paddingHorizontal: 16,
				}}
			>
				{intl.formatMessage(cameraScreenMessages.permissionMessage)}
			</Text>

			<View style={styles.buttonContainer}>
				{canAskAgain ? (
					<Button onPress={onRequestPermission}>
						{intl.formatMessage(cameraScreenMessages.permissionRequestButton)}
					</Button>
				) : (
					<Button onPress={onOpenSettings}>
						{intl.formatMessage(cameraScreenMessages.permissionSettingsButton)}
					</Button>
				)}

				<Button onPress={onCancel} variant="outline">
					{intl.formatMessage(cameraScreenMessages.permissionCancel)}
				</Button>
			</View>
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
		backgroundColor: 'rgba(0, 0, 0, 0.85)',
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: 24,
	},
	buttonContainer: {
		gap: 12,
		width: '100%',
		marginTop: 32,
		justifyContent: 'center',
		alignItems: 'center',
	},
});
