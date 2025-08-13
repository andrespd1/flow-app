import { Pressable, StyleSheet, ViewStyle, View } from 'react-native';
import { Text } from './base/Text';
import { useTheme } from '@src/theme';
import { BUTTON_DIMENSIONS } from '@src/components/shared';
import React from 'react';

const Button = ({ children, onPress, style, disabled = false, variant = 'primary', ...props }: ButtonProps) => {
	const { theme } = useTheme();

	const getBackgroundColor = (pressed: boolean) => {
		if (variant === 'secondary') return 'transparent';
		if (disabled) return theme.colors.primaryDisabled;
		if (pressed) return theme.colors.primaryHover;
		return theme.colors.primary;
	};

	const getTextColor = () => {
		if (disabled) return theme.colors.textDisabled;
		if (variant === 'secondary') return theme.colors.textSecondary;
		return theme.colors.textOnPrimary;
	};

	const getTextOpacity = (pressed: boolean) => {
		if (variant === 'secondary' && pressed) return 0.7;
		return 1;
	};

	const styles = StyleSheet.create({
		container: {
			paddingVertical: theme.spacing.xl,
			paddingHorizontal: theme.spacing.lg,
			width: BUTTON_DIMENSIONS.width,
			alignItems: 'center',
			justifyContent: 'center',
			borderRadius: BUTTON_DIMENSIONS.borderRadius,
		},
		primaryButton: {
			paddingVertical: theme.spacing.xl,
			paddingHorizontal: theme.spacing.lg,
			width: BUTTON_DIMENSIONS.width,
			alignItems: 'center',
			justifyContent: 'center',
			borderRadius: BUTTON_DIMENSIONS.borderRadius,
		},
		secondaryButton: {
			alignSelf: 'center',
		},
		text: {
			color: getTextColor(),
			...(variant === 'secondary' && {
				textDecorationLine: 'underline',
			}),
		},
	});

	if (variant === 'primary') {
		return (
			<Pressable
				style={({ pressed }) => [
					styles.primaryButton,
					{ backgroundColor: getBackgroundColor(pressed) },
					style,
				]}
				onPress={disabled ? undefined : onPress}
				disabled={disabled}
				{...props}
			>
				<Text weight="semibold" size="xl" align="center" style={styles.text}>
					{children}
				</Text>
			</Pressable>
		);
	}

	// Secondary variant: Container for spacing + Text-only pressable
	return (
		<View style={[styles.container, { backgroundColor: 'transparent' }, style]}>
			<Pressable
				style={({ pressed }) => [
					styles.secondaryButton,
					{ opacity: getTextOpacity(pressed) },
				]}
				onPress={disabled ? undefined : onPress}
				disabled={disabled}
				{...props}
			>
				<Text weight="semibold" size="xl" align="center" style={styles.text}>
					{children}
				</Text>
			</Pressable>
		</View>
	);
};

type ButtonVariant = 'primary' | 'secondary';

interface ButtonProps {
	children?: React.ReactNode;
	onPress?: () => void;
	disabled?: boolean;
	variant?: ButtonVariant;
	style?: ViewStyle;
}
export default Button;
