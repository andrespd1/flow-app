import { useState, useCallback, useMemo, useRef } from 'react';
import { TextInput, StyleSheet, TextInputProps, Keyboard, Pressable } from 'react-native';
import { Text } from './base/Text';
import { useTheme } from '@src/theme';
import { Container, Stack } from './base';
import { defineMessages, FormattedMessage, useIntl } from 'react-intl';
import { Icon } from './base/Icon';

// Types/Interfaces at top
interface TextAreaProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
	showLabel?: boolean;
	value: string;
	onChangeText: (text: string) => void;
	label?: string;
	placeholder?: string;
	error?: string;
	disabled?: boolean;
	validate?: (text: string) => string | undefined;
	showDoneButton?: boolean;
}

// Constants outside component
const TEXTAREA_DIMENSIONS = {
	borderRadius: 12,
	minHeight: 85,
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
const SCOPE = 'flow.components.TextArea';
const messages = defineMessages({
	label: {
		id: `${SCOPE}.label`,
		defaultMessage: 'TextArea',
	},
	placeholder: {
		id: `${SCOPE}.placeholder`,
		defaultMessage: 'Enter text',
	},
	done: {
		id: `${SCOPE}.done`,
		defaultMessage: 'Done',
	},
});

const TextArea = ({
	showLabel = true,
	value,
	onChangeText,
	label,
	placeholder,
	error,
	disabled = false,
	validate,
	showDoneButton = false,
	...textInputProps
}: TextAreaProps) => {
	const intl = useIntl();
	const { theme } = useTheme();

	// Refs
	const textInputRef = useRef<TextInput>(null);

	// State
	const [isFocused, setIsFocused] = useState(false);
	const [validationError, setValidationError] = useState<string | undefined>();

	// Computed values
	const displayError = error || validationError;
	const borderColor = useMemo(() => {
		if (displayError) return theme.colors.textArea.borderError;
		if (isFocused) return theme.colors.textArea.borderFocus;
		return theme.colors.textArea.border;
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

	const handleFocus = useCallback(
		(e: any) => {
			setIsFocused(true);
			// Call external onFocus handler if provided
			if (textInputProps.onFocus) {
				textInputProps.onFocus(e);
			}
		},
		[textInputProps],
	);

	const handleBlur = useCallback(
		(e: any) => {
			setIsFocused(false);
			// Run validation on blur if provided
			if (validate && value) {
				const error = validate(value);
				setValidationError(error);
			}
			// Call external onBlur handler if provided
			if (textInputProps.onBlur) {
				textInputProps.onBlur(e);
			}
		},
		[validate, value, textInputProps],
	);

	const handleDonePress = useCallback(() => {
		Keyboard.dismiss();
		textInputRef.current?.blur();
	}, []);

	// Styles
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					width: '100%',
					maxWidth: TEXTAREA_DIMENSIONS.maxWidth,
				},
				label: {
					marginBottom: 8,
					paddingLeft: 16,
				},
				inputRow: {
					backgroundColor: disabled
						? theme.colors.textArea.backgroundDisabled
						: theme.colors.textArea.background,
					borderRadius: TEXTAREA_DIMENSIONS.borderRadius,
					borderWidth: 1,
					borderColor: borderColor,
					minHeight: TEXTAREA_DIMENSIONS.minHeight,
					// iOS shadow
					shadowColor: theme.colors.textArea.shadowColor,
					shadowOffset: INPUT_SHADOW_CONFIG.shadowOffset,
					shadowRadius: INPUT_SHADOW_CONFIG.shadowRadius,
					// Merge with dynamic shadow
					...shadowStyle,
				},
				textInput: {
					paddingHorizontal: theme.spacing.lg,
					paddingVertical: theme.spacing.md,
					color: disabled ? theme.colors.textArea.textDisabled : theme.colors.textArea.text,
					fontSize: TEXTAREA_DIMENSIONS.fontSize,
					fontFamily: theme.typography.weights.regular,
					flex: 1,
					minHeight: TEXTAREA_DIMENSIONS.minHeight,
					textAlignVertical: 'top',
				},
				errorText: {
					color: theme.colors.textArea.errorText,
					marginTop: 4,
					paddingLeft: 16,
				},
				doneButton: {
					backgroundColor: theme.colors.textArea.doneButton.background,
					borderRadius: 16,
					paddingHorizontal: 12,
					paddingVertical: 6,
					flexDirection: 'row',
					alignItems: 'center',
					gap: 4,
					marginTop: 8,
					alignSelf: 'flex-end',
				},
				doneButtonText: {
					color: theme.colors.textArea.doneButton.text,
					fontSize: 14,
					fontFamily: theme.typography.weights.medium,
				},
			}),
		[theme, borderColor, shadowStyle, disabled],
	);

	return (
		<Container layout={{ flex: 0 }} style={styles.container}>
			{showLabel && (
				<Text weight="medium" size="xl" style={styles.label}>
					{label || <FormattedMessage {...messages.label} />}
				</Text>
			)}

			<Stack direction="horizontal" gap={0} style={styles.inputRow} align="start">
				<TextInput
					ref={textInputRef}
					style={styles.textInput}
					value={value}
					onChangeText={handleTextChange}
					placeholder={placeholder || intl.formatMessage(messages.placeholder)}
					placeholderTextColor={theme.colors.textArea.placeholder}
					multiline={true}
					returnKeyType="default"
					editable={!disabled}
					{...textInputProps}
					onFocus={handleFocus}
					onBlur={handleBlur}
				/>
			</Stack>

			{showDoneButton && isFocused && (
				<Pressable style={styles.doneButton} onPress={handleDonePress}>
					<Text size="sm" style={styles.doneButtonText}>
						{intl.formatMessage(messages.done)}
					</Text>
					<Icon name="checkmark-circle" size={16} color={theme.colors.textArea.doneButton.icon} />
				</Pressable>
			)}

			{Boolean(displayError) && (
				<Text size="base" style={styles.errorText}>
					{displayError}
				</Text>
			)}
		</Container>
	);
};

export default TextArea;
export type { TextAreaProps };
