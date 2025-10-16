import { useMemo } from 'react';
import { Stack, Text } from '@src/components';
import Input from '@src/components/Input';
import { useTheme } from '@src/theme';
import { Controller, useFormContext } from 'react-hook-form';
import { FormattedMessage, useIntl } from 'react-intl';
import messages from '../createEventScreenMessages';
import ChipGroup from '@src/components/ChipGroup';

const validateTitle = (value: string) => {
	if (value.length < 2) return 'Title must be at least 2 characters';
	return undefined;
};

const EventTitleStep = () => {
	const { theme } = useTheme();
	const { control } = useFormContext();
	const intl = useIntl();

	const CATEGORY_OPTIONS = useMemo(
		() => [
			{
				label: intl.formatMessage(messages.eventTitleStep.categoryParty),
				value: 'party',
			},
			{
				label: intl.formatMessage(messages.eventTitleStep.categoryFood),
				value: 'food',
			},
			{
				label: intl.formatMessage(messages.eventTitleStep.categoryDrinks),
				value: 'drinks',
			},
			{
				label: intl.formatMessage(messages.eventTitleStep.categoryOutdoor),
				value: 'outdoor',
			},
			{
				label: intl.formatMessage(messages.eventTitleStep.categoryMusic),
				value: 'music',
			},
			{
				label: intl.formatMessage(messages.eventTitleStep.categoryChill),
				value: 'chill',
			},
			{
				label: intl.formatMessage(messages.eventTitleStep.categoryGaming),
				value: 'gaming',
			},
			{
				label: intl.formatMessage(messages.eventTitleStep.categoryTravel),
				value: 'travel',
			},
		],
		[intl],
	);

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
				<Controller
					control={control}
					name="title"
					rules={{
						validate: validateTitle,
					}}
					render={({ field: { onChange, value }, fieldState: { error } }) => (
						<Input
							label={intl.formatMessage(messages.eventTitleStep.inputLabel)}
							placeholder={intl.formatMessage(messages.eventTitleStep.inputPlaceholder)}
							value={value}
							onChangeText={onChange}
							validate={validateTitle}
							error={error?.message}
						/>
					)}
				/>
				<Controller
					control={control}
					name="eventType"
					render={({ field: { onChange, value } }) => (
						<Stack gap={'lg'}>
							<ChipGroup
								options={CATEGORY_OPTIONS}
								mode="single"
								value={value || ''}
								onChange={onChange}
								label={intl.formatMessage(messages.eventTitleStep.categoryLabel)}
							/>
							<Text size="md" style={{ color: theme.colors.textTertiary }}>
								<FormattedMessage {...messages.eventTitleStep.eventTypeDisclaimer} />
							</Text>
						</Stack>
					)}
				/>
			</Stack>
		</>
	);
};
export default EventTitleStep;
