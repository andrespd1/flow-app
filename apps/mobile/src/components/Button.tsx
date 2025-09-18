import React, { useMemo } from 'react';
import { Pressable, StyleSheet, ViewStyle, View } from 'react-native';
import { Text } from './base/Text';
import { LoadingDots } from './base';
import { Icon, IconLibrary } from './base/Icon';
import { useTheme } from '@src/theme';

// Types/Interfaces at top
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';
export type IconDirection = 'left' | 'right';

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
	const getTextColor = (pressed: boolean) => {
		if (isInteractionDisabled) {
			return theme.colors.button[variant].textDisabled;
		}

		if (variant === 'secondary' && pressed) {
			return theme.colors.button.secondary.textHover;
		}

		return theme.colors.button[variant].textColor;
	};

	const getBackgroundColor = (pressed: boolean) => {
		const buttonColors = theme.colors.button[variant];

		if (isInteractionDisabled) {
			return buttonColors.backgroundDisabled;
		}

		if (pressed) {
			return buttonColors.backgroundHover;
		}

		return buttonColors.background;
	};

	const getTextOpacity = (pressed: boolean) => {
		// For secondary variant, we handle opacity in text color directly
		return 1;
	};

	const getBorderStyle = () => {
		if (variant === 'outline' && !isInteractionDisabled) {
			return {
				borderWidth: 1,
				borderColor: theme.colors.button.outline.borderColor,
			};
		}
		return {};
	};

	// Render icon if provided
	const renderIcon = (pressed: boolean = false) => {
		if (!icon) return null;

		return (
			<Icon
				name={icon.name}
				library={icon.library || DEFAULT_ICON_LIBRARY}
				size={ICON_SIZE}
				color={getTextColor(pressed)}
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
	}, [theme.spacing, theme.colors, variant, hasIcon]);

	// Content rendering logic
	const renderContent = (pressed: boolean = false) => {
		if (loading) {
			return <LoadingDots size={LOADING_DOTS_SIZE} color={getTextColor(pressed)} />;
		}

		const iconElement = renderIcon(pressed);
		const textElement = children ? (
			<Text
				weight="semibold"
				size="xl"
				align="center"
				style={{
					color: getTextColor(pressed),
					...(variant === 'secondary' && {
						textDecorationLine: 'underline',
					}),
				}}
			>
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

	// Primary, outline, and danger variants render (full button style)
	if (variant === 'primary' || variant === 'outline' || variant === 'danger') {
		return (
			<Pressable
				style={({ pressed }) => [
					styles.primaryButton,
					{ backgroundColor: getBackgroundColor(pressed) },
					getBorderStyle(),
					style,
				]}
				onPress={isInteractionDisabled ? undefined : onPress}
				disabled={isInteractionDisabled}
				{...props}
			>
				{({ pressed }) => (
					<View style={styles.contentContainer}>{renderContent(pressed)}</View>
				)}
			</Pressable>
		);
	}

	// Secondary variant render (minimal style)
	return (
		<View style={[styles.container, { backgroundColor: 'transparent' }, style]}>
			<Pressable
				style={({ pressed }) => [styles.secondaryButton, { opacity: getTextOpacity(pressed) }]}
				onPress={isInteractionDisabled ? undefined : onPress}
				disabled={isInteractionDisabled}
				{...props}
			>
				{({ pressed }) => (
					<View style={styles.contentContainer}>{renderContent(pressed)}</View>
				)}
			</Pressable>
		</View>
	);
};

export default Button;
