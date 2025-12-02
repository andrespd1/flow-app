import { StyleSheet } from 'react-native';
import { TextInput } from 'react-native-gesture-handler';
import { useTheme } from '@src/theme';
import { useIntl } from 'react-intl';
import { PhotoPromptItemMessages } from '../PhotoPromptItemMessages';
import { Text } from '@src/components/base';

interface RequestChangeFormProps {
	title: string;
}

const RequestChangeForm = ({ title }: RequestChangeFormProps) => {
	const { theme } = useTheme();
	const intl = useIntl();

	const styles = StyleSheet.create({
		promptText: {
			color: theme.colors.textPlaceholder,
		},
		input: {
			color: theme.colors.inputText,
			marginTop: 6,
			backgroundColor: theme.colors.inputBackground,
			paddingVertical: 6,
			paddingHorizontal: 8,
			borderRadius: 12,
			height: 60,
		},
	});

	return (
		<>
			<Text weight="semibold" size="md">
				{title}
			</Text>
			<Text size="md" style={styles.promptText}>
				{intl.formatMessage(PhotoPromptItemMessages.changeRequestPrompt)}
			</Text>
			<TextInput
				style={styles.input}
				placeholder={intl.formatMessage(PhotoPromptItemMessages.changeRequestPlaceholder)}
				placeholderTextColor={theme.colors.textPlaceholder}
				multiline
			/>
		</>
	);
};

export default RequestChangeForm;
