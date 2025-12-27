import { Controller, useFormContext } from 'react-hook-form';
import { defineMessages, useIntl } from 'react-intl';
import { TextArea } from '@src/components';

const SCOPE = 'formFields.description';

const messages = defineMessages({
	label: {
		id: `${SCOPE}.label`,
		defaultMessage: 'Description',
	},
	placeholder: {
		id: `${SCOPE}.placeholder`,
		defaultMessage: 'Competitive vibes, good music, snacks covered 🍕',
	},
	errorRequired: {
		id: `${SCOPE}.errorRequired`,
		defaultMessage: 'Description is required',
	},
});

interface DescriptionFieldProps {
	required?: boolean;
}

const DescriptionField = ({ required = false }: DescriptionFieldProps) => {
	const { control } = useFormContext();
	const intl = useIntl();

	return (
		<Controller
			control={control}
			name="description"
			rules={{
				required: required ? intl.formatMessage(messages.errorRequired) : undefined,
			}}
			render={({ field: { onChange, value }, fieldState: { error } }) => (
				<TextArea
					label={intl.formatMessage(messages.label)}
					placeholder={intl.formatMessage(messages.placeholder)}
					value={value}
					onChangeText={onChange}
					showDoneButton
					error={error?.message}
				/>
			)}
		/>
	);
};

export default DescriptionField;
