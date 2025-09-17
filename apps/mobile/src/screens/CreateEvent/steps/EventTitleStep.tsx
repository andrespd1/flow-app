import { Stack, Text } from '@src/components';
import Input from '@src/components/Input';
import { useTheme } from '@src/theme';
import { View } from 'react-native';
import { Controller, useFormContext } from 'react-hook-form';
import { FormattedMessage, useIntl } from 'react-intl';
import createEventScreenMessages from '../createEventScreenMessages';

const validateTitle = (value: string) => {
	if (value.length < 2) return 'Title must be at least 2 characters';
	return undefined;
};

const EventTitleStep = () => {
	const { theme } = useTheme();
	const { control } = useFormContext();
	const intl = useIntl();

	return (
		<>
			<Stack>
				<Text weight="bold" size="5xl" style={{ color: theme.colors.textPrimary }}>
					<FormattedMessage {...createEventScreenMessages.eventTitleStep.title} />
				</Text>
				<Text size="lg" style={{ color: theme.colors.textSecondary }}>
					<FormattedMessage {...createEventScreenMessages.eventTitleStep.description} />
				</Text>
			</Stack>
			<View style={{ marginTop: 32 }}>
				<Controller
					control={control}
					name="title"
					rules={{
						validate: validateTitle,
					}}
					render={({ field: { onChange, value }, fieldState: { error } }) => (
						<Input
							label={intl.formatMessage(createEventScreenMessages.eventTitleStep.inputLabel)}
							placeholder={intl.formatMessage(createEventScreenMessages.eventTitleStep.inputPlaceholder)}
							value={value}
							onChangeText={onChange}
							validate={validateTitle}
							error={error?.message}
						/>
					)}
				/>
			</View>
		</>
	);
};
export default EventTitleStep;
