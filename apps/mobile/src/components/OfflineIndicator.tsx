import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './base/Text';
import { useNetworkState } from '@src/hooks/useNetworkState';
import { useTheme } from '@src/theme';

export const OfflineIndicator = () => {
	const { isOffline } = useNetworkState();
	const { theme } = useTheme();
	const insets = useSafeAreaInsets();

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
				No Internet Connection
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
