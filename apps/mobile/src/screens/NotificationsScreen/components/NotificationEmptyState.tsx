import { View, StyleSheet } from 'react-native';
import { Icon } from '@components/base/Icon';
import { Text } from '@components/base/Text';
import { useTheme } from '@theme/context';
import { useIntl } from 'react-intl';
import { NotificationsScreenMessages } from '../NotificationsScreenMessages';

export function NotificationEmptyState() {
	const { theme } = useTheme();
	const intl = useIntl();

	return (
		<View style={styles.container}>
			<View
				style={[
					styles.iconContainer,
					{ backgroundColor: theme.colors.notification.background },
				]}
			>
				<Icon
					name="notifications-outline"
					size={64}
					color={theme.colors.notification.emptyStateIcon}
				/>
			</View>

			<Text
				size="3xl"
				weight="semibold"
				style={[
					styles.primaryText,
					{
						color: theme.colors.notification.emptyStateText,
					},
				]}
			>
				{intl.formatMessage(NotificationsScreenMessages.emptyStatePrimary)}
			</Text>

			<Text
				size="md"
				style={[
					styles.secondaryText,
					{
						color: theme.colors.notification.emptyStateSubtext,
					},
				]}
			>
				{intl.formatMessage(NotificationsScreenMessages.emptyStateSecondary)}
			</Text>

			<View style={styles.listContainer}>
				<Text
					size="md"
					style={[
						styles.listItem,
						{
							color: theme.colors.notification.emptyStateSubtext,
						},
					]}
				>
					• {intl.formatMessage(NotificationsScreenMessages.emptyStateInvitations)}
				</Text>
				<Text
					size="md"
					style={[
						styles.listItem,
						{
							color: theme.colors.notification.emptyStateSubtext,
						},
					]}
				>
					• {intl.formatMessage(NotificationsScreenMessages.emptyStatePhotos)}
				</Text>
				<Text
					size="md"
					style={[
						styles.listItem,
						{
							color: theme.colors.notification.emptyStateSubtext,
						},
					]}
				>
					• {intl.formatMessage(NotificationsScreenMessages.emptyStateUpdates)}
				</Text>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: 32,
	},
	iconContainer: {
		width: 120,
		height: 120,
		borderRadius: 60,
		justifyContent: 'center',
		alignItems: 'center',
		marginBottom: 24,
	},
	primaryText: {
		lineHeight: 28,
		textAlign: 'center',
		marginBottom: 8,
	},
	secondaryText: {
		lineHeight: 20,
		textAlign: 'center',
		marginBottom: 24,
	},
	listContainer: {
		alignItems: 'flex-start',
	},
	listItem: {
		lineHeight: 24,
	},
});
