import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Stack, Text, SkeletonItem } from './base';
import { StackHeaderProps } from '@react-navigation/stack';
import { useTheme } from '@src/theme';
import type { StackScreenOptions } from '@src/navigation/types';

/**
 * Header Component
 *
 * Custom header for stack navigators that provides:
 * - Title display with loading states
 * - Back button with customizable icon and behavior
 * - Notification bell icon
 * - Additional action buttons
 * - Safe area inset handling
 */
const Header = ({ navigation, options, back }: StackHeaderProps) => {
	const { theme } = useTheme();
	const insets = useSafeAreaInsets();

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
						<Pressable onPress={() => {}} hitSlop={8}>
							<Icon name="notifications-outline" size="lg" color={theme.colors.textTertiary} />
						</Pressable>
					)}
					{actions?.map((action) => (
						<Pressable key={`key-${action.icon}}`} onPress={action.onPress} hitSlop={8}>
							<Icon name={action.icon} size="lg" />
						</Pressable>
					))}
				</Stack>
			</Stack>
		</View>
	);
};

export default Header;
