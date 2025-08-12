import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { Text } from './base/Text';
import { useTheme } from '@src/theme';
import React from 'react';

const Button = ({ children, onPress, style, disabled = false, ...props }: ButtonProps) => {
	const { theme } = useTheme();

	const getBackgroundColor = (pressed: boolean) => {
		if (disabled) return theme.colors.primaryDisabled;
		if (pressed) return theme.colors.primaryHover;
		return theme.colors.primary;
	};

	const styles = StyleSheet.create({
		button: {
			paddingVertical: theme.spacing.xl,
			paddingHorizontal: theme.spacing.lg,
			minHeight: 44,
			width: 285,
			alignItems: 'center',
			justifyContent: 'center',
			borderRadius: 12,
		},
		text: {
			color: disabled ? theme.colors.textDisabled : theme.colors.textOnPrimary,
		},
	});

	return (
		<Pressable
			style={({ pressed }) => [styles.button, { backgroundColor: getBackgroundColor(pressed) }, style]}
			onPress={disabled ? undefined : onPress}
			disabled={disabled}
			{...props}
		>
			<Text weight="semibold" size="xl" align="center" style={styles.text}>
				{children}
			</Text>
		</Pressable>
	);
};

interface ButtonProps {
	children?: React.ReactNode;
	onPress?: () => void;
	disabled?: boolean;
	style?: ViewStyle;
}
export default Button;
