import { Button, Stack } from '@src/components';
import { FormattedMessage, MessageDescriptor, useIntl } from 'react-intl';
import messages from '../createEventScreenMessages';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@src/theme';

export const STICKY_FOOTER_CONFIG = {
	GRADIENT_HEIGHT: 70,
	BUTTON_AREA_HEIGHT: 140,
	get TOTAL_SAFE_PADDING() {
		return this.BUTTON_AREA_HEIGHT + this.GRADIENT_HEIGHT;
	},
};

interface CreateEventActionsProps {
	isEventCreated: boolean;
	isCreatingEvent: boolean;
	currentStep: {
		primaryActionLabel: MessageDescriptor;
	};
	previousStep: {
		stepName: MessageDescriptor;
	} | null;
	onPrimaryAction: () => void;
	onSecondaryAction: () => void;
}

const CreateEventActions = ({
	isEventCreated,
	isCreatingEvent,
	currentStep,
	previousStep,
	onPrimaryAction,
	onSecondaryAction,
}: CreateEventActionsProps) => {
	const { bottom } = useSafeAreaInsets();
	const { theme } = useTheme();
	const { formatMessage } = useIntl();

	if (isEventCreated) {
		return (
			<Stack flex align="center" justify="end">
				<Button
					icon={{ name: 'add' }}
					loading={isCreatingEvent}
					onPress={onPrimaryAction}
					iconDirection="left"
				>
					<FormattedMessage {...messages.invitePeopleButton} />
				</Button>
				<Button onPress={onSecondaryAction} variant="outline">
					<FormattedMessage {...messages.seeFullDetailsButton} />
				</Button>
			</Stack>
		);
	}

	const styles = StyleSheet.create({
		container: {
			position: 'absolute',
			bottom: 0,
			right: 0,
			left: 0,
		},
		gradient: {
			paddingTop: STICKY_FOOTER_CONFIG.GRADIENT_HEIGHT,
			paddingBottom: 16 + bottom,
			paddingHorizontal: 32,
		},
	});

	return (
		<View style={styles.container}>
			<LinearGradient
				colors={[`${theme.colors.background}00`, `${theme.colors.background}CC`, theme.colors.background]}
				style={styles.gradient}
				pointerEvents="box-none"
			>
				<Stack align="center" justify="center" gap="md">
					<Button
						icon={{ name: 'arrow-forward' }}
						loading={isCreatingEvent}
						onPress={onPrimaryAction}
						iconDirection="right"
					>
						<FormattedMessage {...currentStep.primaryActionLabel} />
					</Button>
					{previousStep && (
						<Button onPress={onSecondaryAction} variant="secondary">
							<FormattedMessage
								{...messages.backTo}
								values={{ stepName: formatMessage(previousStep.stepName) }}
							/>
						</Button>
					)}
				</Stack>
			</LinearGradient>
		</View>
	);
};

export default CreateEventActions;
