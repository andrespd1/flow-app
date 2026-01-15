import React, { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Icon, Stack, Text } from './base';
import { useTheme } from '@src/theme';
import { IconLibrary } from './base/Icon';
import { CommonActions, getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { defineMessages, useIntl } from 'react-intl';

const SCOPE = 'flow.components.Navbar';
const messages = defineMessages({
	feedLabel: {
		id: `${SCOPE}.feedLabel`,
		defaultMessage: 'Feed',
	},
	profileLabel: {
		id: `${SCOPE}.profileLabel`,
		defaultMessage: 'Profile',
	},
});

interface NavItemIcon {
	default: string;
	active?: string;
	library?: IconLibrary;
}

interface NavItemConfig {
	id: string;
	icon: NavItemIcon;
	labelKey?: 'feedLabel' | 'profileLabel';
	primaryAction?: boolean;
	tabName: string;
	rootScreen: string;
}

interface NavItemProps extends Omit<NavItemConfig, 'labelKey'> {
	label?: string;
	isActive: boolean;
	color: string;
	onPress: () => void;
}

const NAVBAR_ITEMS: NavItemConfig[] = [
	{
		id: 'feed',
		icon: { default: 'cards-outline', active: 'cards', library: 'material-community' },
		labelKey: 'feedLabel',
		tabName: 'FeedTab',
		rootScreen: 'FeedRoot',
	},
	{
		id: 'create',
		icon: { default: 'add-circle-outline' },
		primaryAction: true,
		tabName: 'CreateTab',
		rootScreen: 'CreateRoot',
	},
	{
		id: 'profile',
		icon: { default: 'person-outline', active: 'person' },
		labelKey: 'profileLabel',
		tabName: 'ProfileTab',
		rootScreen: 'ProfileRoot',
	},
];

const styles = StyleSheet.create({
	navItem: {
		alignItems: 'center',
		justifyContent: 'center',
		gap: 4,
	},
	label: {
		// Style will be applied inline for color
	},
});

const NavItem = React.memo<NavItemProps>(({ id, icon, label, primaryAction, isActive, color, onPress }) => {
	const iconName = isActive && icon.active ? icon.active : icon.default;
	const iconSize = primaryAction ? '3xl' : 'lg';

	const accessibilityLabel = label || `Navigate to ${id}`;
	const accessibilityState = { selected: isActive };

	return (
		<Pressable
			style={styles.navItem}
			onPress={onPress}
			accessibilityRole="tab"
			accessibilityLabel={accessibilityLabel}
			accessibilityState={accessibilityState}
			testID={`navbar-${id}`}
		>
			<Icon name={iconName} library={icon.library} size={iconSize} color={color} />
			{label && (
				<Text size="base" weight="bold" style={[styles.label, { color }]}>
					{label}
				</Text>
			)}
		</Pressable>
	);
});

NavItem.displayName = 'NavItem';

/**
 * Helper function to check if the user is on the root screen of a tab stack
 * @param route - The current route from navigation state
 * @param rootScreen - The name of the root screen to check against
 * @returns true if on root screen or initial state, false if on nested screen
 */
const isOnRootScreen = (route: any, rootScreen: string): boolean => {
	const focusedRouteName = getFocusedRouteNameFromRoute(route);
	return !focusedRouteName || focusedRouteName === rootScreen;
};

const Navbar = ({ state, navigation }: BottomTabBarProps) => {
	const { theme } = useTheme();
	const insets = useSafeAreaInsets();
	const intl = useIntl();

	const handleNavigation = useCallback(
		(tabName: string, rootScreen: string) => {
			const currentRoute = state.routes[state.index];
			const isCurrentTab = currentRoute?.name === tabName;
			const isOnRoot = isOnRootScreen(currentRoute, rootScreen);

			if (isCurrentTab && isOnRoot) {
				if (tabName === 'FeedTab') {
					navigation.navigate(tabName, {
						screen: rootScreen,
						params: { refresh: Date.now() },
					});
				}
			} else if (isCurrentTab) {
				navigation.dispatch(
					CommonActions.reset({
						index: 0,
						routes: [{ name: tabName, params: { screen: rootScreen } }],
					}),
				);
			} else if (tabName === 'CreateTab') {
				navigation.navigate(tabName, {
					screen: rootScreen,
					params: { previousTab: currentRoute?.name },
				});
			} else {
				navigation.navigate(tabName, { screen: rootScreen });
			}
		},
		[navigation, state],
	);

	const navItems = useMemo(() => {
		const currentRoute = state.routes[state.index];

		return NAVBAR_ITEMS.map((item) => {
			const isCurrentTab = currentRoute?.name === item.tabName;
			const isActive = isCurrentTab && isOnRootScreen(currentRoute, item.rootScreen);
			let color: string;
			if (item.primaryAction) {
				color = theme.colors.primaryActionNavigation;
			} else {
				color = isActive ? theme.colors.selectedActionNavigation : theme.colors.unselectedActionNavigation;
			}

			const label = item.labelKey ? intl.formatMessage(messages[item.labelKey]) : undefined;

			return {
				...item,
				label,
				isActive,
				color,
				onPress: () => handleNavigation(item.tabName, item.rootScreen),
			};
		});
	}, [state, theme, handleNavigation, intl]);

	return (
		<View style={{ paddingBottom: insets.bottom }}>
			<Stack
				direction="horizontal"
				align="center"
				justify="space-around"
				spacing={{ paddingHorizontal: '2xl', paddingTop: 'md' }}
			>
				{navItems.map((item) => (
					<NavItem key={item.id} {...item} />
				))}
			</Stack>
		</View>
	);
};

export default Navbar;
