import { View, StyleSheet, Pressable } from 'react-native';
import { Icon } from '@components/base/Icon';
import { Text } from '@components/base/Text';
import { useTheme } from '@theme/context';
import { Notification } from '@flow/shared/entities';
import { NotificationType } from '@flow/shared/enums';
import { formatRelativeTime } from '@utils/dateUtils';

interface NotificationItemProps {
	notification: Notification;
	onPress: (notification: Notification) => void;
}

export function NotificationItem({ notification, onPress }: NotificationItemProps) {
	const { theme } = useTheme();
	const isUnread = !notification.readAtUtc;

	const getNotificationIcon = () => {
		switch (notification.type) {
			case NotificationType.PHOTO_PROMPT:
				return 'camera';
			case NotificationType.INVITATIONS:
				return 'mail';
			case NotificationType.EVENT_UPDATES:
			default:
				return 'notifications';
		}
	};

	const relativeTime = notification.sentAtUtc
		? formatRelativeTime(notification.sentAtUtc)
		: '';

	return (
		<Pressable
			onPress={() => onPress(notification)}
			style={({ pressed }) => [styles.container, pressed && styles.pressed]}
		>
			{isUnread && (
				<View
					style={[
						styles.unreadIndicator,
						{ backgroundColor: theme.colors.primaryHover },
					]}
				/>
			)}

			<View
				style={[
					styles.iconContainer,
					{ backgroundColor: isUnread ? theme.colors.primarySelected : theme.colors.surface },
				]}
			>
				<Icon
					name={getNotificationIcon()}
					size={28}
					color={isUnread ? theme.colors.primaryActive : theme.colors.textSecondary}
				/>
			</View>

			<View style={styles.contentContainer}>
				<View style={styles.headerRow}>
					<Text
						size="lg"
						weight="semibold"
						style={[
							styles.title,
							{
								color: theme.colors.textOnBackground,
							},
						]}
						numberOfLines={2}
					>
						{notification.title}
					</Text>
					{relativeTime && (
						<Text
							size="base"
							style={[
								styles.time,
								{
									color: theme.colors.notification.time,
								},
							]}
						>
							{relativeTime}
						</Text>
					)}
				</View>

				<Text
					size="md"
					style={[
						styles.body,
						{
							color: theme.colors.notification.textSecondary,
						},
					]}
					numberOfLines={3}
				>
					{notification.body}
				</Text>
			</View>
		</Pressable>
	);
}

const styles = StyleSheet.create({
	container: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingHorizontal: 16,
		paddingVertical: 12,
		gap: 20,
		minHeight: 110,
		position: 'relative',
	},
	pressed: {
		opacity: 0.7,
	},
	unreadIndicator: {
		position: 'absolute',
		left: 0,
		top: 0,
		bottom: 0,
		width: 3,
	},
	iconContainer: {
		width: 48,
		height: 48,
		borderRadius: 12,
		padding: 10,
		justifyContent: 'center',
		alignItems: 'center',
	},
	contentContainer: {
		flex: 1,
	},
	headerRow: {
		flexDirection: 'row',
		alignItems: 'flex-start',
		justifyContent: 'space-between',
		marginBottom: 6,
	},
	title: {
		lineHeight: 20,
		flex: 1,
		marginRight: 8,
	},
	body: {
		lineHeight: 20,
	},
	time: {
		lineHeight: 16,
		flexShrink: 0,
	},
});
