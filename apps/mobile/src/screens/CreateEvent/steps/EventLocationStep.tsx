import { Text } from '@src/components';
import { useTheme } from '@src/theme';
import { FormattedMessage } from 'react-intl';
import messages from '../createEventScreenMessages';
import { LocationFields } from '@src/formFields';

const EventLocationStep = () => {
	const { theme } = useTheme();

	return (
		<>
			<Text size="3xl" style={{ color: theme.colors.textOnBackground, marginBottom: 24 }} weight="semibold">
				<FormattedMessage {...messages.eventLocationStep.description} />
			</Text>
			<LocationFields />
		</>
	);
};
export default EventLocationStep;
