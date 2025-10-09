import { useState, useCallback, useMemo } from 'react';
import { TextInput, StyleSheet, TextInputProps } from 'react-native';
import { Text } from './base/Text';
import { useTheme } from '@src/theme';
import { Container, Stack } from './base';
import { defineMessages, FormattedMessage, useIntl } from 'react-intl';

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
	...textInputProps
}: TextAreaProps) => {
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
					backgroundColor: disabled ? theme.colors.inputDisabledBg : theme.colors.inputBackground,
					borderRadius: TEXTAREA_DIMENSIONS.borderRadius,
					borderWidth: 1,
					borderColor: borderColor,
					minHeight: TEXTAREA_DIMENSIONS.minHeight,
					// iOS shadow
					shadowColor: theme.colors.primaryActive,
					shadowOffset: INPUT_SHADOW_CONFIG.shadowOffset,
					shadowRadius: INPUT_SHADOW_CONFIG.shadowRadius,
					// Merge with dynamic shadow
					...shadowStyle,
				},
				textInput: {
					paddingHorizontal: theme.spacing.lg,
					paddingVertical: theme.spacing.md,
					color: disabled ? theme.colors.textDisabled : theme.colors.inputText,
					fontSize: TEXTAREA_DIMENSIONS.fontSize,
					fontFamily: theme.typography.weights.regular,
					flex: 1,
					minHeight: TEXTAREA_DIMENSIONS.minHeight,
					textAlignVertical: 'top',
				},
				errorText: {
					color: theme.colors.error,
					marginTop: 4,
					paddingLeft: 16,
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
					style={styles.textInput}
					value={value}
					onChangeText={handleTextChange}
					placeholder={placeholder || intl.formatMessage(messages.placeholder)}
					placeholderTextColor={theme.colors.inputPlaceholder}
					multiline={true}
					returnKeyType="default"
					onFocus={() => setIsFocused(true)}
					onBlur={handleBlur}
					editable={!disabled}
					{...textInputProps}
				/>
			</Stack>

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
