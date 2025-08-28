import React, { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Icon, Stack, Text } from './base';
import { useTheme } from '@src/theme';
import { RootStackParamList } from '@src/navigation/AppNavigator';
import { IconLibrary } from './base/Icon';

type NavigationProp = StackNavigationProp<RootStackParamList>;
type NavRoutes = keyof RootStackParamList | 'Create'; // 'Create' is a placeholder for future implementation

interface NavItemIcon {
	default: string;
	active?: string;
	library?: IconLibrary;
}

interface NavItemConfig {
	id: string;
	icon: NavItemIcon;
	label?: string;
	primaryAction?: boolean;
	route: NavRoutes;
}

interface NavItemProps extends NavItemConfig {
	isActive: boolean;
	color: string;
	onPress: () => void;
}

interface NavbarProps {
	currentRoute: string;
}

const NAVBAR_ITEMS: NavItemConfig[] = [
	{
		id: 'feed',
		icon: { default: 'cards-outline', active: 'cards', library: 'material-community' },
		label: 'Feed',
		route: 'Feed',
	},
	{
		id: 'create',
		icon: { default: 'add-circle-outline' },
		primaryAction: true,
		route: 'Create',
	},
	{
		id: 'profile',
		icon: { default: 'person-outline', active: 'person' },
		label: 'Profile',
		route: 'Welcome',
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

const Navbar = ({ currentRoute }: NavbarProps) => {
	const { theme } = useTheme();
	const navigation = useNavigation<NavigationProp>();

	const handleNavigation = useCallback(
		(route: NavRoutes) => {
			if (route === 'Create') {
				// Create screen not implemented yet - will be added in future
				console.warn('Create route not implemented yet');
				return;
			}
			navigation.navigate(route);
		},
		[navigation],
	);

	const navItems = useMemo(() => {
		return NAVBAR_ITEMS.map((item) => {
			const isActive = currentRoute === item.route;
			let color: string;
			if (item.primaryAction) {
				color = theme.colors.primaryActionNavigation;
			} else {
				color = isActive ? theme.colors.selectedActionNavigation : theme.colors.unselectedActionNavigation;
			}

			return {
				...item,
				isActive,
				color,
				onPress: () => handleNavigation(item.route),
			};
		});
	}, [currentRoute, theme, handleNavigation]);

	return (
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
	);
};

export default Navbar;
