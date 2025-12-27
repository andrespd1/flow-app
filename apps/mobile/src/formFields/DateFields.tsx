import { useCallback, useRef } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { defineMessages, useIntl } from 'react-intl';
import { Stack } from '@src/components';
import DatePicker from '@src/components/DatePicker';

const SCOPE = 'formFields.dates';

const messages = defineMessages({
	startLabel: {
		id: `${SCOPE}.startLabel`,
		defaultMessage: 'Starts',
	},
	endLabel: {
		id: `${SCOPE}.endLabel`,
		defaultMessage: 'Ends',
	},
	startDateRequired: {
		id: `${SCOPE}.startDateRequired`,
		defaultMessage: 'Start date is required',
	},
	endDateRequired: {
		id: `${SCOPE}.endDateRequired`,
		defaultMessage: 'End date is required',
	},
	startDateTooEarly: {
		id: `${SCOPE}.startDateTooEarly`,
		defaultMessage: "Start date can't be before today's current time",
	},
	endDateTooEarly: {
		id: `${SCOPE}.endDateTooEarly`,
		defaultMessage: "End date can't be before today's current time",
	},
	endDateBeforeStart: {
		id: `${SCOPE}.endDateBeforeStart`,
		defaultMessage: "End date can't be before start date",
	},
});

const DateFields = () => {
	const { control, watch } = useFormContext();
	const intl = useIntl();

	const { startDateUtc: formStartDate } = watch();
	const { current: minimumDate } = useRef(new Date());

	const validateStartDate = useCallback(
		(value: Date) => {
			if (!value) return intl.formatMessage(messages.startDateRequired);
			if (value < minimumDate) return intl.formatMessage(messages.startDateTooEarly);
		},
		[intl, minimumDate],
	);

	const validateEndDate = useCallback(
		(value: Date) => {
			if (!value) return intl.formatMessage(messages.endDateRequired);
			if (value <= formStartDate) return intl.formatMessage(messages.endDateBeforeStart);
			if (value < minimumDate) return intl.formatMessage(messages.endDateTooEarly);
		},
		[formStartDate, intl, minimumDate],
	);

	return (
		<Stack gap={'3xl'}>
			<Controller
				control={control}
				name="startDateUtc"
				rules={{ validate: validateStartDate }}
				render={({ field: { onChange, value }, fieldState: { error } }) => (
					<DatePicker
						label={intl.formatMessage(messages.startLabel)}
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
						label={intl.formatMessage(messages.endLabel)}
						value={value}
						onDateChange={onChange}
						error={error?.message}
						minimumDate={formStartDate ?? minimumDate}
						time
					/>
				)}
			/>
		</Stack>
	);
};

export default DateFields;
