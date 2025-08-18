import React, { useMemo } from 'react';
import { Pressable, StyleSheet, ViewStyle, View } from 'react-native';
import { Text } from './base/Text';
import { LoadingDots } from './base';
import { Icon } from './base/Icon';
import { useTheme } from '@src/theme';

// Types/Interfaces at top
type ButtonVariant = 'primary' | 'secondary';
export type IconDirection = 'left' | 'right';

export type IconLibrary =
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

interface ButtonIcon {
	name: string;
	library?: IconLibrary;
}

interface ButtonProps {
	children?: React.ReactNode;
	onPress?: () => void;
	disabled?: boolean;
	loading?: boolean;
	variant?: ButtonVariant;
	style?: ViewStyle;
	icon?: ButtonIcon;
	iconDirection?: IconDirection;
}

// Constants outside component
const LOADING_DOTS_SIZE = 8;
const DEFAULT_ICON_LIBRARY = 'ionicons';
const ICON_SIZE = 20;

const BUTTON_DIMENSIONS = {
	maxHeight: 48,
	width: 285,
	borderRadius: 12,
} as const;

const Button = ({
	children,
	onPress,
	style,
	disabled = false,
	loading = false,
	variant = 'primary',
	icon,
	iconDirection = 'right',
	...props
}: ButtonProps) => {
	const { theme } = useTheme();

	// Computed values
	const isInteractionDisabled = disabled || loading;
	const hasIcon = Boolean(icon);

	// Memoize text color since it's used in styles
	const textColor = useMemo(() => {
		if (isInteractionDisabled) return theme.colors.textDisabled;
		if (variant === 'secondary') return theme.colors.textSecondary;
		return theme.colors.textOnPrimary;
	}, [isInteractionDisabled, variant, theme.colors]);

	const getBackgroundColor = (pressed: boolean) => {
		if (variant === 'secondary') return 'transparent';
		if (isInteractionDisabled) return theme.colors.primaryDisabled;
		if (pressed) return theme.colors.primaryHover;
		return theme.colors.primary;
	};

	const getTextOpacity = (pressed: boolean) => {
		if (variant === 'secondary' && pressed) return 0.7;
		return 1;
	};

	// Render icon if provided
	const renderIcon = () => {
		if (!icon) return null;

		return (
			<Icon
				name={icon.name}
				library={icon.library || DEFAULT_ICON_LIBRARY}
				size={ICON_SIZE}
				color={textColor}
			/>
		);
	};

	// Styles memoized for performance (base component used frequently)
	const styles = useMemo(() => {
		const baseButtonStyle = {
			paddingVertical: theme.spacing.xl,
			paddingHorizontal: theme.spacing.lg,
			width: BUTTON_DIMENSIONS.width,
			minHeight: 52,
			alignItems: 'center' as const,
			justifyContent: 'center' as const,
			borderRadius: BUTTON_DIMENSIONS.borderRadius,
		};

		return StyleSheet.create({
			container: baseButtonStyle,
			primaryButton: baseButtonStyle,
			secondaryButton: {
				alignSelf: 'center',
				height: 18,
				alignItems: 'center',
				justifyContent: 'center',
			},
			text: {
				color: textColor,
				...(variant === 'secondary' && {
						textDecorationLine: 'underline',
					}),
			},
			contentContainer: {
				alignItems: 'center',
				justifyContent: 'center',
			},
			contentRow: {
				flexDirection: 'row',
				alignItems: 'center',
				justifyContent: 'center',
				gap: hasIcon ? 8 : 0,
			},
		});
	}, [theme.spacing, theme.colors, variant, textColor, hasIcon]);

	// Content rendering logic
	const renderContent = () => {
		if (loading) {
			return <LoadingDots size={LOADING_DOTS_SIZE} color={textColor} />;
		}

		const iconElement = renderIcon();
		const textElement = children ? (
			<Text weight="semibold" size="xl" align="center" style={styles.text}>
				{children}
			</Text>
		) : null;

		// Icon only
		if (iconElement && !textElement) {
			return iconElement;
		}

		// Text only
		if (textElement && !iconElement) {
			return textElement;
		}

		// Both icon and text
		if (iconElement && textElement) {
			return (
				<View style={styles.contentRow}>
					{iconDirection === 'left' ? (
						<>
							{iconElement}
							{textElement}
						</>
					) : (
						<>
							{textElement}
							{iconElement}
						</>
					)}
				</View>
			);
		}

		return null;
	};

	// Primary variant render
	if (variant === 'primary') {
		return (
			<Pressable
				style={({ pressed }) => [
					styles.primaryButton,
					{ backgroundColor: getBackgroundColor(pressed) },
					style,
				]}
				onPress={isInteractionDisabled ? undefined : onPress}
				disabled={isInteractionDisabled}
				{...props}
			>
				<View style={styles.contentContainer}>{renderContent()}</View>
			</Pressable>
		);
	}

	// Secondary variant render
	return (
		<View style={[styles.container, { backgroundColor: 'transparent' }, style]}>
			<Pressable
				style={({ pressed }) => [styles.secondaryButton, { opacity: getTextOpacity(pressed) }]}
				onPress={isInteractionDisabled ? undefined : onPress}
				disabled={isInteractionDisabled}
				{...props}
			>
				<View style={styles.contentContainer}>{renderContent()}</View>
			</Pressable>
		</View>
	);
};

export default Button;
