import { useMemo } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { defineMessages, useIntl } from 'react-intl';
import { Stack } from '@src/components';
import ChipGroup from '@src/components/ChipGroup';
import { useTheme } from '@src/theme';

const SCOPE = 'formFields.eventType';

const messages = defineMessages({
	label: {
		id: `${SCOPE}.label`,
		defaultMessage: 'What kind of hangout?',
	},
	categoryParty: {
		id: `${SCOPE}.categoryParty`,
		defaultMessage: '🎉 Party',
	},
	categoryFood: {
		id: `${SCOPE}.categoryFood`,
		defaultMessage: '🍕 Food',
	},
	categoryDrinks: {
		id: `${SCOPE}.categoryDrinks`,
		defaultMessage: '🍻 Drinks',
	},
	categoryOutdoor: {
		id: `${SCOPE}.categoryOutdoor`,
		defaultMessage: '🏖️ Outdoor',
	},
	categoryMusic: {
		id: `${SCOPE}.categoryMusic`,
		defaultMessage: '🎵 Music',
	},
	categoryChill: {
		id: `${SCOPE}.categoryChill`,
		defaultMessage: '☕ Chill',
	},
	categoryGaming: {
		id: `${SCOPE}.categoryGaming`,
		defaultMessage: '🎮 Gaming',
	},
	categoryTravel: {
		id: `${SCOPE}.categoryTravel`,
		defaultMessage: '✈️ Travel',
	},
});

const TypeField = () => {
	const { theme } = useTheme();
	const { control } = useFormContext();
	const intl = useIntl();

	const CATEGORY_OPTIONS = useMemo(
		() => [
			{
				label: intl.formatMessage(messages.categoryParty),
				value: 'party',
			},
			{
				label: intl.formatMessage(messages.categoryFood),
				value: 'food',
			},
			{
				label: intl.formatMessage(messages.categoryDrinks),
				value: 'drinks',
			},
			{
				label: intl.formatMessage(messages.categoryOutdoor),
				value: 'outdoor',
			},
			{
				label: intl.formatMessage(messages.categoryMusic),
				value: 'music',
			},
			{
				label: intl.formatMessage(messages.categoryChill),
				value: 'chill',
			},
			{
				label: intl.formatMessage(messages.categoryGaming),
				value: 'gaming',
			},
			{
				label: intl.formatMessage(messages.categoryTravel),
				value: 'travel',
			},
		],
		[intl],
	);

	return (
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
						label={intl.formatMessage(messages.label)}
					/>
				</Stack>
			)}
		/>
	);
};

export default TypeField;
