import { Stack, Text } from '@src/components';
import DatePicker from '@src/components/DatePicker';
import { FormattedMessage, useIntl } from 'react-intl';
import messages from '../createEventScreenMessages';
import { useTheme } from '@src/theme';
import { useCallback, useRef } from 'react';
import { Controller, useFormContext } from 'react-hook-form';

const EventDateStep = () => {
	const { theme } = useTheme();
	const { control, watch } = useFormContext();
	const intl = useIntl();

	const { startDateUtc: formStartDate } = watch();
	const { current: minimumDate } = useRef(new Date());

	const validateStartDate = useCallback(
		(value: Date) => {
			if (!value) return intl.formatMessage(messages.eventDateStep.startDateRequired);
			if (value < minimumDate) return intl.formatMessage(messages.eventDateStep.startDateTooEarly);
		},
		[intl],
	);

	const validateEndDate = useCallback(
		(value: Date) => {
			if (!value) return intl.formatMessage(messages.eventDateStep.endDateRequired);
			if (value <= formStartDate) return intl.formatMessage(messages.eventDateStep.endDateBeforeStart);
			if (value < minimumDate) return intl.formatMessage(messages.eventDateStep.endDateTooEarly);
		},
		[formStartDate, intl],
	);

	return (
		<>
			<Text size="3xl" style={{ color: theme.colors.textOnBackground, marginBottom: 24 }} weight="semibold">
				<FormattedMessage {...messages.eventDateStep.description} />
			</Text>
			<Stack gap={'3xl'}>
				<Controller
					control={control}
					name="startDateUtc"
					rules={{ validate: validateStartDate }}
					render={({ field: { onChange, value }, fieldState: { error } }) => (
						<DatePicker
							label={intl.formatMessage(messages.eventDateStep.startDateUtc)}
							value={value}
							onDateChange={onChange}
							error={error?.message}
							minimumDate={minimumDate}
							time
						/>
					)}
				/>
				<Controller
					control={control}
					name="endDateUtc"
					rules={{ validate: validateEndDate }}
					render={({ field: { onChange, value }, fieldState: { error } }) => (
						<DatePicker
							label={intl.formatMessage(messages.eventDateStep.endDateUtc)}
							value={value}
							onDateChange={onChange}
							error={error?.message}
							minimumDate={formStartDate ?? minimumDate}
							time
						/>
					)}
				/>
			</Stack>
		</>
	);
};
export default EventDateStep;
