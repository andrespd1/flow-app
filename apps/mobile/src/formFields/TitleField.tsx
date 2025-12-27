import { Controller, useFormContext } from 'react-hook-form';
import { defineMessages, useIntl } from 'react-intl';
import Input from '@src/components/Input';

const SCOPE = 'formFields.title';

const messages = defineMessages({
	label: {
		id: `${SCOPE}.label`,
		defaultMessage: 'What should we call it?',
	},
	placeholder: {
		id: `${SCOPE}.placeholder`,
		defaultMessage: "Your event's vibes",
	},
	errorTooShort: {
		id: `${SCOPE}.errorTooShort`,
		defaultMessage: 'Title must be at least 2 characters',
	},
});

const TitleField = () => {
	const { control } = useFormContext();
	const intl = useIntl();

	const validateTitle = (value: string) => {
		if (value.length < 2) return intl.formatMessage(messages.errorTooShort);
		return undefined;
	};

	return (
		<Controller
			control={control}
			name="title"
			rules={{
				validate: validateTitle,
			}}
			render={({ field: { onChange, value }, fieldState: { error } }) => (
				<Input
					label={intl.formatMessage(messages.label)}
					placeholder={intl.formatMessage(messages.placeholder)}
					value={value}
					onChangeText={onChange}
					validate={validateTitle}
					error={error?.message}
				/>
			)}
		/>
	);
};

export default TitleField;
