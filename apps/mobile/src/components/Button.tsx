import React, { useMemo } from 'react';
import { Pressable, StyleSheet, ViewStyle, View } from 'react-native';
import { Text } from './base/Text';
import { LoadingDots } from './base';
import { Icon, IconLibrary } from './base/Icon';
import { useTheme } from '@src/theme';

// Types/Interfaces at top
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';
type ButtonSize = 'default' | 'small';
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
	size?: ButtonSize;
	style?: ViewStyle;
	icon?: ButtonIcon;
	iconDirection?: IconDirection;
}

// Constants outside component
const LOADING_DOTS_SIZE = 8;
const DEFAULT_ICON_LIBRARY = 'ionicons';

const BUTTON_DIMENSIONS = {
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
	size = 'default',
	icon,
	iconDirection = 'right',
	...props
}: ButtonProps) => {
	const { theme } = useTheme();

	// Computed values
	const isInteractionDisabled = disabled || loading;
	const hasIcon = Boolean(icon);

	const sizeConfig = useMemo(() => {
		const configs = {
			default: {
				paddingVertical: theme.spacing.xl,
				paddingHorizontal: theme.spacing.lg,
				minHeight: 52,
				textSize: 'xl' as const,
				iconSize: 20,
				width: BUTTON_DIMENSIONS.width,
			},
			small: {
				paddingVertical: theme.spacing.sm,
				paddingHorizontal: theme.spacing.sm,
				minHeight: 32,
				textSize: 'md' as const,
				iconSize: 16,
				width: undefined, // Content-hugging
			},
		};
		return configs[size];
	}, [size, theme.spacing]);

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
				size={sizeConfig.iconSize}
				color={getTextColor(pressed)}
			/>
		);
	};

	const getButtonIconGap = (size: string) => {
		if (size === 'small') return 4;
		return 8;
	};

	const styles = useMemo(() => {
		const baseButtonStyle = {
			paddingVertical: sizeConfig.paddingVertical,
			paddingHorizontal: sizeConfig.paddingHorizontal,
			...(sizeConfig.width && { width: sizeConfig.width }),
			minHeight: sizeConfig.minHeight,
			alignItems: 'center' as const,
			justifyContent: 'center' as const,
			borderRadius: BUTTON_DIMENSIONS.borderRadius,
		};

		return StyleSheet.create({
			container: baseButtonStyle,
			primaryButton: baseButtonStyle,
			secondaryButton: {
				alignSelf: 'center',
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
				gap: hasIcon ? getButtonIconGap(size) : 0,
			},
		});
	}, [sizeConfig, hasIcon, size]);

	// Content rendering logic
	const renderContent = (pressed: boolean = false) => {
		if (loading) {
			return <LoadingDots size={LOADING_DOTS_SIZE} color={getTextColor(pressed)} />;
		}

		const iconElement = renderIcon(pressed);
		const textElement = children ? (
			<Text
				weight="semibold"
				size={sizeConfig.textSize}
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
				{({ pressed }) => <View style={styles.contentContainer}>{renderContent(pressed)}</View>}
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
				{({ pressed }) => <View style={styles.contentContainer}>{renderContent(pressed)}</View>}
			</Pressable>
		</View>
	);
};

export default Button;
