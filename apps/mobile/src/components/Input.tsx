import { useState, useCallback, useMemo } from 'react';
import { TextInput, StyleSheet, TextInputProps, Pressable } from 'react-native';
import { Text } from './base/Text';
import { useTheme } from '@src/theme';
import { Container, Stack } from './base';
import { defineMessages, FormattedMessage, useIntl } from 'react-intl';
import { Icon, IconLibrary, IconSize } from './base/Icon';

// Types/Interfaces at top
interface IconConfig {
	name: string;
	library?: IconLibrary;
	size?: IconSize | number;
	color?: string;
	onPress?: () => void;
}

interface InputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
	showLabel?: boolean;
	value: string;
	onChangeText: (text: string) => void;
	label?: string;
	placeholder?: string;
	error?: string;
	disabled?: boolean;
	validate?: (text: string) => string | undefined;
	leftIcon?: IconConfig;
	rightIcon?: IconConfig;
}

// Constants outside component
const INPUT_DIMENSIONS = {
	borderRadius: 12,
	minHeight: 56,
	fontSize: 16,
	maxWidth: 400,
} as const;

const INPUT_SHADOW_CONFIG = {
	shadowOffset: { width: 0, height: 2 },
	shadowRadius: 6,
	focusOpacity: 0.3,
	focusElevation: 4,
} as const;

// Messages
const SCOPE = 'flow.components.Input';
const messages = defineMessages({
	label: {
		id: `${SCOPE}.label`,
		defaultMessage: 'Input',
	},
	placeholder: {
		id: `${SCOPE}.placeholder`,
		defaultMessage: 'Enter text',
	},
});

const Input = ({
	showLabel = true,
	value,
	onChangeText,
	label,
	placeholder,
	error,
	disabled = false,
	validate,
	leftIcon,
	rightIcon,
	...textInputProps
}: InputProps) => {
	const intl = useIntl();
	const { theme } = useTheme();

	// State
	const [isFocused, setIsFocused] = useState(false);
	const [validationError, setValidationError] = useState<string | undefined>();

	// Computed values
	const displayError = error || validationError;
	const borderColor = useMemo(() => {
		if (displayError) return theme.colors.error;
		if (isFocused) return theme.colors.inputFocusBorder;
		return theme.colors.inputBorder;
	}, [displayError, isFocused, theme.colors]);

	const shadowStyle = useMemo(
		() => ({
			shadowOpacity: isFocused && !displayError ? INPUT_SHADOW_CONFIG.focusOpacity : 0,
			elevation: isFocused && !displayError ? INPUT_SHADOW_CONFIG.focusElevation : 0,
		}),
		[isFocused, displayError],
	);

	// Event handlers
	const handleTextChange = useCallback(
		(text: string) => {
			// Clear validation error when user starts typing
			if (validationError) {
				setValidationError(undefined);
			}

			// Run validation if provided
			if (validate && text) {
				const error = validate(text);
				setValidationError(error);
			}

			onChangeText(text);
		},
		[onChangeText, validate, validationError],
	);

	const handleBlur = () => {
		setIsFocused(false);
		// Run validation on blur if provided
		if (validate && value) {
			const error = validate(value);
			setValidationError(error);
		}
	};

	const handleSubmitEditing = () => {
		handleBlur();
	};

	// Styles
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					width: '100%',
					maxWidth: INPUT_DIMENSIONS.maxWidth,
				},
				label: {
					marginBottom: 8,
					paddingLeft: 16,
				},
				inputRow: {
					backgroundColor: disabled ? theme.colors.inputDisabledBg : theme.colors.inputBackground,
					borderRadius: INPUT_DIMENSIONS.borderRadius,
					borderWidth: 1,
					borderColor: borderColor,
					minHeight: INPUT_DIMENSIONS.minHeight,
					// iOS shadow
					shadowColor: theme.colors.primaryActive,
					shadowOffset: INPUT_SHADOW_CONFIG.shadowOffset,
					shadowRadius: INPUT_SHADOW_CONFIG.shadowRadius,
					// Merge with dynamic shadow
					...shadowStyle,
				},
				textInput: {
					paddingLeft: leftIcon ? 0 : theme.spacing.lg,
					paddingRight: rightIcon ? 0 : theme.spacing.lg,
					paddingVertical: theme.spacing.xl,
					color: disabled ? theme.colors.textDisabled : theme.colors.inputText,
					fontSize: INPUT_DIMENSIONS.fontSize,
					fontFamily: theme.typography.weights.regular,
					flex: 1,
					height: '100%',
				},
				iconContainer: {
					paddingHorizontal: theme.spacing.sm,
				},
				errorText: {
					color: theme.colors.error,
					marginTop: 4,
					paddingLeft: 16,
				},
			}),
		[theme, borderColor, shadowStyle, disabled, leftIcon, rightIcon],
	);

	return (
		<Container layout={{ flex: 0 }} style={styles.container}>
			{showLabel && (
				<Text weight="medium" size="xl" style={styles.label}>
					{label || <FormattedMessage {...messages.label} />}
				</Text>
			)}

			<Stack direction="horizontal" gap={0} style={styles.inputRow} align="center">
				{leftIcon && (
					<Pressable
						onPress={leftIcon.onPress}
						disabled={!leftIcon.onPress || disabled}
						style={styles.iconContainer}
					>
						<Icon
							name={leftIcon.name}
							library={leftIcon.library}
							size={leftIcon.size ?? 'md'}
							color={
								leftIcon.color ?? (leftIcon.onPress ? theme.colors.inputText : theme.colors.inputPlaceholder)
							}
						/>
					</Pressable>
				)}
				<TextInput
					style={styles.textInput}
					value={value}
					onChangeText={handleTextChange}
					placeholder={placeholder || intl.formatMessage(messages.placeholder)}
					placeholderTextColor={theme.colors.inputPlaceholder}
					returnKeyType="done"
					onFocus={() => setIsFocused(true)}
					onBlur={handleBlur}
					onSubmitEditing={handleSubmitEditing}
					editable={!disabled}
					{...textInputProps}
				/>
				{rightIcon && (
					<Pressable
						onPress={rightIcon.onPress}
						disabled={!rightIcon.onPress || disabled}
						style={styles.iconContainer}
					>
						<Icon
							name={rightIcon.name}
							library={rightIcon.library}
							size={rightIcon.size ?? 'md'}
							color={
								rightIcon.color ??
								(rightIcon.onPress ? theme.colors.inputText : theme.colors.inputPlaceholder)
							}
						/>
					</Pressable>
				)}
			</Stack>

			{Boolean(displayError) && (
				<Text size="base" style={styles.errorText}>
					{displayError}
				</Text>
			)}
		</Container>
	);
};

export default Input;
export type { InputProps };
