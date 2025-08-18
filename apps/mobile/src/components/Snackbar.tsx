import { useEffect, useState, useMemo } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@src/theme';
import { Text } from './base/Text';
import { Icon, type IconSize } from './base/Icon';

// Types/Interfaces
type SnackbarPosition = 'top' | 'bottom';

type IconLibrary =
	| 'material'
	| 'material-community'
	| 'ionicons'
	| 'fontawesome'
	| 'fontawesome5'
	| 'antdesign'
	| 'entypo'
	| 'evilicons'
	| 'feather'
	| 'foundation'
	| 'octicons'
	| 'simpleline'
	| 'zocial';

type NotificationType = 'success' | 'error' | 'warning' | 'info';

interface SnackbarProps {
	message: string;
	iconName?: string;
	iconLibrary?: IconLibrary;
	position?: SnackbarPosition;
	backgroundColor?: string;
	visible: boolean;
	type?: NotificationType;
	onHide?: () => void;
}

// Constants
const ANIMATION_DURATION = 300;
const MAX_WIDTH = 320;
const MIN_HEIGHT = 64;
const ICON_SIZE: IconSize = 'lg';

// Semantic colors for notification types
const SEMANTIC_COLORS = {
	success: '#10B981', // Green
	error: '#EF4444', // Red
	warning: '#F59E0B', // Orange
	info: '#3B82F6', // Blue
};

// Default icons for notification types
const DEFAULT_ICONS = {
	success: 'check-circle',
	error: 'alert-circle',
	warning: 'alert-triangle',
	info: 'info-circle',
};

const Snackbar: React.FC<SnackbarProps> = ({
	message,
	iconName,
	iconLibrary = 'material-community',
	position = 'top',
	backgroundColor,
	visible,
	type,
	onHide,
}) => {
	const { theme } = useTheme();
	const insets = useSafeAreaInsets();

	// Determine final icon and color based on type
	const finalIconName = iconName || (type ? DEFAULT_ICONS[type] : undefined);
	
	// Memoize expensive color computations
	const computedColors = useMemo(() => ({
		iconColor: type ? SEMANTIC_COLORS[type] : theme.colors.textOnSurface,
		iconBackgroundColor: type ? `${SEMANTIC_COLORS[type]}20` : 'transparent', // 20% opacity
		enhancedBackgroundColor: backgroundColor || `${theme.colors.surface}F0`, // Add slight opacity for better contrast
		borderLeftColor: type ? SEMANTIC_COLORS[type] : 'transparent',
	}), [type, theme.colors.surface, theme.colors.textOnSurface, backgroundColor]);

	// Animation value
	const [animationValue] = useState(new Animated.Value(0));

	// Handle show/hide animations based on visible prop
	useEffect(() => {
		if (visible) {
			// Start show animation
			Animated.timing(animationValue, {
				toValue: 1,
				duration: ANIMATION_DURATION,
				useNativeDriver: true,
			}).start();
		} else {
			// Start hide animation
			Animated.timing(animationValue, {
				toValue: 0,
				duration: ANIMATION_DURATION,
				useNativeDriver: true,
			}).start();
		}
	}, [visible, animationValue]);

	// Memoize position calculations
	const positions = useMemo(() => ({
		topPosition: position === 'top' ? insets.top + 16 : undefined,
		bottomPosition: position === 'bottom' ? insets.bottom + 16 : undefined,
	}), [position, insets.top, insets.bottom]);

	// Memoize text style
	const textStyle = useMemo(() => ({
		color: theme.colors.textOnSurface
	}), [theme.colors.textOnSurface]);

	// Memoize animation transform configuration
	const animationTransform = useMemo(() => ({
		opacity: animationValue,
		transform: [{
			translateY: animationValue.interpolate({
				inputRange: [0, 1],
				outputRange: [position === 'top' ? -50 : 50, 0],
			}),
		}],
	}), [animationValue, position]);

	// Static styles to prevent re-rendering
	const styles = useMemo(() => {
		return StyleSheet.create({
			container: {
				...StyleSheet.absoluteFillObject,
				justifyContent: position === 'top' ? 'flex-start' : 'flex-end',
				alignItems: 'center',
				paddingTop: position === 'top' ? positions.topPosition : 0,
				paddingBottom: position === 'bottom' ? positions.bottomPosition : 0,
				pointerEvents: 'box-none', // Allow touches to pass through container
			},
			snackbar: {
				backgroundColor: computedColors.enhancedBackgroundColor,
				borderRadius: 16,
				borderLeftWidth: 4,
				borderLeftColor: computedColors.borderLeftColor,
				paddingVertical: 16,
				paddingHorizontal: 20,
				flexDirection: 'row',
				alignItems: 'center',
				maxWidth: MAX_WIDTH,
				minHeight: MIN_HEIGHT,
				marginHorizontal: 16,
				shadowColor: '#000',
				shadowOffset: {
					width: 0,
					height: 4,
				},
				shadowOpacity: 0.35,
				shadowRadius: 6,
				elevation: 8,
				pointerEvents: 'auto', // Snackbar itself should receive touches
			},
			iconContainer: {
				marginRight: 16,
				width: 32,
				height: 32,
				borderRadius: 16,
				backgroundColor: computedColors.iconBackgroundColor,
				justifyContent: 'center',
				alignItems: 'center',
			},
			textContainer: {
				flex: 1,
			},
		});
	}, [position, positions, computedColors]);

	// Don't render anything if not visible
	if (!visible) return null;

	return (
		<View style={styles.container}>
			<Animated.View style={[styles.snackbar, animationTransform]}>
				{finalIconName && (
					<View style={styles.iconContainer}>
						<Icon name={finalIconName} library={iconLibrary} size={ICON_SIZE} color={computedColors.iconColor} />
					</View>
				)}

				<View style={styles.textContainer}>
					<Text weight="semibold" size="lg" style={textStyle} numberOfLines={2}>
						{message}
					</Text>
				</View>
			</Animated.View>
		</View>
	);
};

export default Snackbar;
export type { SnackbarPosition, IconLibrary };
