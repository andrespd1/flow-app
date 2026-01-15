import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './base/Text';
import { useNetworkState } from '@src/hooks/useNetworkState';
import { useTheme } from '@src/theme';
import { defineMessages, useIntl } from 'react-intl';

const SCOPE = 'flow.components.OfflineIndicator';
const messages = defineMessages({
	noConnection: {
		id: `${SCOPE}.noConnection`,
		defaultMessage: 'No Internet Connection',
	},
});

export const OfflineIndicator = () => {
	const { isOffline } = useNetworkState();
	const { theme } = useTheme();
	const insets = useSafeAreaInsets();
	const intl = useIntl();

	if (!isOffline) return null;

	return (
		<View
			style={[
				styles.container,
				{
					backgroundColor: theme.colors.warning || '#F59E0B',
					top: insets.top,
				},
			]}
		>
			<Text size="sm" weight="medium" style={{ color: '#FFFFFF' }}>
				{intl.formatMessage(messages.noConnection)}
			</Text>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		paddingVertical: 8,
		alignItems: 'center',
		justifyContent: 'center',
		zIndex: 9999,
	},
});
