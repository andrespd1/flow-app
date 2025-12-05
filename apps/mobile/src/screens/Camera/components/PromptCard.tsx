import { View, StyleSheet } from 'react-native';
import { useIntl } from 'react-intl';
import { Text } from '@src/components';
import { useTheme } from '@src/theme';
import { cameraScreenMessages } from '../cameraScreenMessages';
import { PROMPT_CARD_WIDTH } from '../constants';

interface PromptCardProps {
	promptTitle: string;
}

export const PromptCard = ({ promptTitle }: PromptCardProps) => {
	const { theme } = useTheme();
	const intl = useIntl();

	return (
		<View style={styles.container}>
			<Text size="md" weight="medium" align="center" style={{ color: theme.colors.textSecondary }}>
				{intl.formatMessage(cameraScreenMessages.promptLabel)}
			</Text>
			<Text
				size="xl"
				weight="semibold"
				style={{ color: theme.colors.textOnBackground, textAlign: 'center', paddingHorizontal: 16 }}
			>
				{promptTitle}
			</Text>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		backgroundColor: 'rgba(0, 0, 0, 0.7)',
		position: 'absolute',
		bottom: 200,
		padding: 16,
		width: PROMPT_CARD_WIDTH,
		borderRadius: 16,
		alignItems: 'center',
		borderColor: 'rgba(255,255,255,0.1)',
		gap: 6,
	},
});
