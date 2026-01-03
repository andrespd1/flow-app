import { Pressable, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Stack, Text, Icon } from './base';
import { useTheme } from '@src/theme';

interface NotificationPermissionBannerProps {
	title: string;
	description: string;
	actionText: string;
	onPress: () => void;
	onDismiss?: () => void;
	style?: StyleProp<ViewStyle>;
}

const NotificationPermissionBanner = ({
	title,
	description,
	actionText,
	onPress,
	onDismiss,
	style,
}: NotificationPermissionBannerProps) => {
	const { theme } = useTheme();

	return (
		<Pressable
			onPress={onPress}
			style={[styles.container, { backgroundColor: theme.colors.primarySelected }, style]}
		>
			<Stack direction="horizontal" align="center" gap="md" flex>
				<Icon name="notifications-outline" library="ionicons" size="lg" color={theme.colors.primary} />
				<Stack flex gap="xs">
					<Text size="md" weight="semibold" style={{ color: theme.colors.textOnBackground }}>
						{title}
					</Text>
					<Text size="sm" style={{ color: theme.colors.textSecondary }}>
						{description}
					</Text>
					<Text size="sm" weight="semibold" style={{ color: theme.colors.primary }}>
						{actionText}
					</Text>
				</Stack>
				{onDismiss && (
					<Pressable onPress={onDismiss} hitSlop={12}>
						<Icon name="close" size="md" color={theme.colors.textSecondary} />
					</Pressable>
				)}
			</Stack>
		</Pressable>
	);
};

const styles = StyleSheet.create({
	container: {
		paddingVertical: 12,
		paddingHorizontal: 20,
		borderRadius: 12,
		marginHorizontal: 16,
		marginBottom: 12,
	},
});

export default NotificationPermissionBanner;
