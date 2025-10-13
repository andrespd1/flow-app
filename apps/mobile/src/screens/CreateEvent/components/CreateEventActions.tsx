import { Button, Stack } from '@src/components';
import { FormattedMessage } from 'react-intl';
import messages from '../createEventScreenMessages';

interface CreateEventActionsProps {
	isEventCreated: boolean;
	isCreatingEvent: boolean;
	currentStep: {
		primaryActionLabel: any;
	};
	previousStep: {
		stepName: string;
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
	if (isEventCreated) {
		return (
			<Stack flex align="center" justify="end">
				<Button icon={{ name: 'add' }} loading={isCreatingEvent} onPress={onPrimaryAction} iconDirection="left">
					<FormattedMessage {...messages.invitePeopleButton} />
				</Button>
				<Button onPress={onSecondaryAction} variant="outline">
					<FormattedMessage {...messages.seeFullDetailsButton} />
				</Button>
			</Stack>
		);
	}

	return (
		<Stack flex align="center" justify="end">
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
					<FormattedMessage {...messages.backTo} values={{ stepName: previousStep.stepName }} />
				</Button>
			)}
		</Stack>
	);
};

export default CreateEventActions;
