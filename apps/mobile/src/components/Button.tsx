import React, { useMemo } from 'react';
import { Pressable, StyleSheet, ViewStyle, View } from 'react-native';
import { Text } from './base/Text';
import { LoadingDots } from './base';
import { useTheme } from '@src/theme';

// Types/Interfaces at top
type ButtonVariant = 'primary' | 'secondary';

interface ButtonProps {
	children?: React.ReactNode;
	onPress?: () => void;
	disabled?: boolean;
	loading?: boolean;
	variant?: ButtonVariant;
	style?: ViewStyle;
}

// Constants outside component
const LOADING_DOTS_SIZE = 8;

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
	...props
}: ButtonProps) => {
	const { theme } = useTheme();

	// Computed values with useMemo for complex calculations
	const isInteractionDisabled = disabled || loading;

	const getBackgroundColor = (pressed: boolean) => {
		if (variant === 'secondary') return 'transparent';
		if (isInteractionDisabled) return theme.colors.primaryDisabled;
		if (pressed) return theme.colors.primaryHover;
		return theme.colors.primary;
	};

	const getTextColor = () => {
		if (isInteractionDisabled) return theme.colors.textDisabled;
		if (variant === 'secondary') return theme.colors.textSecondary;
		return theme.colors.textOnPrimary;
	};

	const getTextOpacity = (pressed: boolean) => {
		if (variant === 'secondary' && pressed) return 0.7;
		return 1;
	};

	// Styles memoized for performance (base component used frequently)
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					paddingVertical: theme.spacing.xl,
					paddingHorizontal: theme.spacing.lg,
					width: BUTTON_DIMENSIONS.width,
					minHeight: 52,
					alignItems: 'center',
					justifyContent: 'center',
					borderRadius: BUTTON_DIMENSIONS.borderRadius,
				},
				primaryButton: {
					paddingVertical: theme.spacing.xl,
					paddingHorizontal: theme.spacing.lg,
					width: BUTTON_DIMENSIONS.width,
					minHeight: 52,
					alignItems: 'center',
					justifyContent: 'center',
					borderRadius: BUTTON_DIMENSIONS.borderRadius,
				},
				secondaryButton: {
					alignSelf: 'center',
					height: 18,
					alignItems: 'center',
					justifyContent: 'center',
					// borderWidth: 2,
				},
				text: {
					color: getTextColor(),
					...(variant === 'secondary' && {
						textDecorationLine: 'underline',
					}),
				},
				contentContainer: {
					alignItems: 'center',
					justifyContent: 'center',
				},
			}),
		[theme.spacing, theme.colors, variant, isInteractionDisabled],
	);

	// Content rendering logic
	const renderContent = () => {
		if (loading) {
			return <LoadingDots size={LOADING_DOTS_SIZE} color={getTextColor()} />;
		}

		return (
			<Text weight="semibold" size="xl" align="center" style={styles.text}>
				{children}
			</Text>
		);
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
