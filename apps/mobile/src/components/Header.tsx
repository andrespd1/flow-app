import { Pressable, View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Stack, Text, SkeletonItem } from './base';
import { StackHeaderProps } from '@react-navigation/stack';
import { CommonActions } from '@react-navigation/native';
import { useTheme } from '@src/theme';
import type { StackScreenOptions } from '@src/navigation/types';
import { useNotificationState } from '@src/contexts/NotificationStateContext';
import { BASE_COLORS } from '@src/theme/colors';

/**
 * Header Component
 *
 * Custom header for stack navigators that provides:
 * - Title display with loading states
 * - Back button with customizable icon and behavior
 * - Notification bell icon with unread badge
 * - Additional action buttons
 * - Safe area inset handling
 */
const Header = ({ navigation, options, back }: StackHeaderProps) => {
	const { theme } = useTheme();
	const insets = useSafeAreaInsets();
	const { unreadCount } = useNotificationState();

	// Extract custom options with defaults
	const {
		title,
		titleLoading = false,
		showBack,
		back: backConfig,
		showNotifications = true,
		actions,
	} = options as StackScreenOptions;

	// Determine if back button should be shown
	// showBack can be: true (force show), false (force hide), undefined (auto-detect)
	const shouldShowBack = showBack ?? !!back;

	// Back button configuration
	const backIcon = backConfig?.icon || 'chevron-back';
	const onPressGoBack = backConfig?.onPress ?? (() => navigation.goBack());

	const renderTitle = () => {
		if (titleLoading) {
			return <SkeletonItem height={20} width={200} borderRadius={4} />;
		}

		if (title) {
			return (
				<Text size="3xl" weight="bold" style={{ flexShrink: 1 }} numberOfLines={1}>
					{title}
				</Text>
			);
		}

		return null;
	};

	return (
		<View
			style={{
				paddingTop: insets.top,
				paddingLeft: insets.left,
				paddingRight: insets.right,
				backgroundColor: theme.colors.background,
			}}
		>
			<Stack
				direction="horizontal"
				justify="space-between"
				spacing={{ paddingHorizontal: 'xl', paddingVertical: 'xs' }}
			>
				<Stack direction="horizontal" align="center" gap="sm" flex={1}>
					<View style={{ width: 24 }}>
						{shouldShowBack && (
							<Pressable onPress={onPressGoBack} hitSlop={8}>
								<Icon name={backIcon} size="lg" />
							</Pressable>
						)}
					</View>
					{renderTitle()}
				</Stack>
				<Stack direction="horizontal" align="center" gap="xl" justify="end">
					{showNotifications && (
						<Pressable
							onPress={() => {
								// Navigate to Notifications screen in FeedTab
								navigation.dispatch(
									CommonActions.navigate({
										name: 'FeedTab',
										params: {
											screen: 'Notifications',
										},
									}),
								);
							}}
							hitSlop={8}
						>
							<View>
								<Icon
									name="notifications-outline"
									size="lg"
									color={theme.colors.textOnBackground}
								/>
								{unreadCount > 0 && (
									<View
										style={[
											styles.badge,
											{ backgroundColor: theme.colors.primary },
										]}
									>
										<Text size="sm" weight="bold" style={{ color: theme.colors.textOnPrimary }}>
											{unreadCount > 99 ? '+99' : unreadCount}
										</Text>
									</View>
								)}
							</View>
						</Pressable>
					)}
					{actions?.map((action, index) => {
						const iconColor = action.disabled ? BASE_COLORS.neutral400 : theme.colors.textOnBackground;
						const textColor = action.disabled ? BASE_COLORS.neutral400 : theme.colors.textOnBackground;

						return (
							<Pressable
								key={`action-${index}`}
								onPress={action.onPress}
								hitSlop={8}
								disabled={action.disabled}
							>
								{action.text ? (
									<View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
										{action.icon && <Icon name={action.icon} size="md" color={iconColor} />}
										<Text size="md" weight="medium" style={{ color: textColor }}>
											{action.text}
										</Text>
									</View>
								) : (
									action.icon && <Icon name={action.icon} size="lg" color={iconColor} />
								)}
							</Pressable>
						);
					})}
				</Stack>
			</Stack>
		</View>
	);
};

const styles = StyleSheet.create({
	badge: {
		position: 'absolute',
		top: -4,
		right: -8,
		minWidth: 18,
		height: 18,
		borderRadius: 9,
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: 4,
	},
});

export default Header;
