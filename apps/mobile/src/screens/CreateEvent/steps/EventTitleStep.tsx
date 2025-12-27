import { Stack, Text } from '@src/components';
import { useTheme } from '@src/theme';
import { FormattedMessage, useIntl } from 'react-intl';
import messages from '../createEventScreenMessages';
import { TitleField, TypeField } from '@src/formFields';

const EventTitleStep = () => {
	const { theme } = useTheme();
	const intl = useIntl();

	return (
		<>
			<Stack>
				<Text weight="bold" size="5xl" style={{ color: theme.colors.textPrimary }}>
					<FormattedMessage {...messages.eventTitleStep.title} />
				</Text>
				<Text size="lg" style={{ color: theme.colors.textSecondary }}>
					<FormattedMessage {...messages.eventTitleStep.description} />
				</Text>
			</Stack>
			<Stack style={{ marginTop: 32 }} gap={'2xl'}>
				<TitleField />
				<TypeField />
				<Text size="md" style={{ color: theme.colors.textTertiary }}>
					{intl.formatMessage(messages.eventTitleStep.eventTypeDisclaimer)}
				</Text>
			</Stack>
		</>
	);
};
export default EventTitleStep;
