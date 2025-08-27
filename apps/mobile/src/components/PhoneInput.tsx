import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { TextInput, StyleSheet, TextInputProps, View, Pressable } from 'react-native';
import { Text } from './base/Text';
import { useTheme } from '@src/theme';
import { Container, Icon, Stack } from './base';
import ModalOption from './ModalOption';
import { defineMessages, FormattedMessage, useIntl } from 'react-intl';
import BottomSheet from './BottomSheet';
import { AsYouType, parseDigits, isValidPhoneNumber, CountryCode } from 'libphonenumber-js';

interface CountryCodeData {
	code: string;
	icon: string;
	name: string;
	id: string;
}

interface PhoneValue {
	raw: string;
	formatted: string;
	formattedWithCountryCode: string;
}

interface PhoneInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
	showLabel?: boolean;
	value: PhoneValue;
	onChangeText: (phoneValue: PhoneValue, isValid: boolean) => void;
	selectedCountry: CountryCodeData;
	onCountryChange: (country: CountryCodeData) => void;
	countries: CountryCodeData[];
	disabled?: boolean;
}

// Constants
const MAX_PHONE_LENGTH = 15;
const AUTO_FOCUS_DELAY = 300;

// Messages
const SCOPE = 'flow.components.PhoneInput';
const messages = defineMessages({
	label: {
		id: `${SCOPE}.label`,
		defaultMessage: 'Phone number',
	},
	placeholder: {
		id: `${SCOPE}.placeholder`,
		defaultMessage: 'Enter your phone number',
	},
	countryOrRegion: {
		id: `${SCOPE}.countryOrRegion`,
		defaultMessage: 'Country/Region',
	},
	invalidNumber: {
		id: `${SCOPE}.invalidNumber`,
		defaultMessage: 'Please enter a valid phone number',
	},
});

const PhoneInput = ({
	showLabel = true,
	onChangeText,
	value,
	onCountryChange,
	selectedCountry,
	countries,
	disabled = false,
	...textInputProps
}: PhoneInputProps) => {
	const intl = useIntl();
	const { theme } = useTheme();

	// State
	const [isFocused, setIsFocused] = useState(false);
	const [isCountryListOpen, setIsCountryListOpen] = useState(false);
	const [displayValue, setDisplayValue] = useState('');
	const [isValid, setIsValid] = useState(false);

	// Refs
	const textInputRef = useRef<TextInput>(null);
	const previousDisplayValueRef = useRef('');
	const currentRawValueRef = useRef('');

	// Memoized helper functions
	const formatRawDigits = useCallback(
		(rawDigits: string): string => {
			if (!rawDigits) return '';
			const formatter = new AsYouType(selectedCountry?.id as CountryCode);
			return formatter.input(rawDigits);
		},
		[selectedCountry?.id],
	);

	const formatWithCountryCode = useCallback(
		(rawDigits: string): string => {
			if (!rawDigits) return '';
			try {
				const fullNumber = selectedCountry?.code + rawDigits;
				const formatter = new AsYouType();
				return formatter.input(fullNumber);
			} catch (error) {
				return selectedCountry?.code + ' ' + formatRawDigits(rawDigits);
			}
		},
		[selectedCountry?.code, formatRawDigits],
	);

	const validatePhoneNumber = useCallback(
		(rawDigits: string): boolean => {
			if (!rawDigits) return false;
			try {
				const fullNumber = selectedCountry?.code + rawDigits;
				return isValidPhoneNumber(fullNumber);
			} catch (error) {
				return false;
			}
		},
		[selectedCountry?.code],
	);

	// Computed values
	const borderColor = useMemo(() => {
		if (displayValue && !isValid) return theme.colors.error;
		if (isFocused) return theme.colors.inputFocusBorder;
		return theme.colors.inputBorder;
	}, [displayValue, isValid, isFocused, theme.colors]);

	const shadowStyle = useMemo(
		() => ({
			shadowOpacity: isFocused && isValid ? 0.3 : 0,
			elevation: isFocused && isValid ? 4 : 0,
		}),
		[isFocused, isValid],
	);

	// Update display value when raw value or country changes
	useEffect(() => {
		if (value.raw) {
			const formatted = formatRawDigits(value.raw);
			setDisplayValue(formatted);
			previousDisplayValueRef.current = formatted;
			currentRawValueRef.current = value.raw;
		} else {
			setDisplayValue('');
			previousDisplayValueRef.current = '';
			currentRawValueRef.current = '';
		}
	}, [value.raw, formatRawDigits]);

	useEffect(() => {
		onChangeText(
			{
				...value,
				formattedWithCountryCode: formatWithCountryCode(value?.raw),
			},
			isValid,
		);
	}, [selectedCountry?.code]);

	// Event handlers
	const handleTextChange = useCallback(
		(text: string) => {
			const previousDisplayValue = previousDisplayValueRef.current;
			const currentRawValue = currentRawValueRef.current;
			const isDeleting = text.length < previousDisplayValue.length;

			let finalRawDigits: string;

			if (isDeleting) {
				// User is deleting - remove last digit from raw value
				finalRawDigits = currentRawValue.slice(0, -1);
			} else {
				// User is typing - extract new digits from input
				const inputDigits = parseDigits(text);
				const previousDigits = parseDigits(previousDisplayValue);

				if (inputDigits.length > previousDigits.length) {
					// User typed new digits - append to current raw value
					const newDigits = inputDigits.slice(previousDigits.length);
					finalRawDigits = (currentRawValue + newDigits).slice(0, MAX_PHONE_LENGTH);
				} else {
					// Fallback - use all extracted digits
					finalRawDigits = inputDigits.slice(0, MAX_PHONE_LENGTH);
				}
			}

			// Format the final raw digits
			const finalFormattedValue = formatRawDigits(finalRawDigits);
			const finalFormattedWithCountryCode = formatWithCountryCode(finalRawDigits);

			// Validate phone number internally
			const isValidNumber = validatePhoneNumber(finalRawDigits);

			// Update state and refs
			setDisplayValue(finalFormattedValue);
			setIsValid(isValidNumber);
			previousDisplayValueRef.current = finalFormattedValue;
			currentRawValueRef.current = finalRawDigits;

			// Pass PhoneValue object to parent component with validation result
			onChangeText?.(
				{
					raw: finalRawDigits,
					formatted: finalFormattedValue,
					formattedWithCountryCode: finalFormattedWithCountryCode,
				},
				isValidNumber,
			);
		},
		[formatRawDigits, formatWithCountryCode, validatePhoneNumber, onChangeText],
	);

	// Multi-line handlers worth extracting
	const handleCountryPress = () => {
		setIsCountryListOpen(true);
		setIsFocused(true);
	};

	const handleCountrySelect = useCallback(
		(country: CountryCodeData) => {
			onCountryChange(country);
			setIsCountryListOpen(false);
			// Auto-focus TextInput after BottomSheet closes
			setTimeout(() => {
				setIsFocused(true);
				textInputRef.current?.focus();
			}, AUTO_FOCUS_DELAY);
		},
		[onCountryChange],
	);

	// Country item renderer
	const renderCountryItem = useCallback(
		(country: CountryCodeData) => {
			return (
				<ModalOption
					key={country.id}
					selected={country.id === selectedCountry.id}
					onPress={() => handleCountrySelect(country)}
				>
					<View style={styles.countryInfo}>
						<Text>{country.icon}</Text>
						<Text>{country.name}</Text>
					</View>
					<Text>{country.code}</Text>
				</ModalOption>
			);
		},
		[selectedCountry.id, handleCountrySelect],
	);

	// Styles
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					width: '100%',
					maxWidth: 400,
				},
				label: {
					marginBottom: 8,
					paddingLeft: 16,
				},
				inputRow: {
					backgroundColor: theme.colors.inputBackground,
					borderRadius: 12,
					borderWidth: 1,
					borderColor: borderColor,
					minHeight: 56,
					// iOS shadow
					shadowColor: theme.colors.primaryActive,
					shadowOffset: { width: 0, height: 2 },
					shadowRadius: 6,
					// Merge with dynamic shadow
					...shadowStyle,
				},
				countrySelector: {
					flexDirection: 'row',
					alignItems: 'center',
					justifyContent: 'center',
					paddingHorizontal: theme.spacing.lg,
					borderRightWidth: 1,
					borderRightColor: theme.colors.inputSeparator,
					gap: 4,
					flex: 0,
					width: 96,
				},
				textInput: {
					paddingHorizontal: theme.spacing.lg,
					paddingVertical: theme.spacing.xl,
					color: theme.colors.inputText,
					fontSize: 16,
					fontFamily: theme.typography.weights.regular,
					flex: 1,
					height: '100%',
				},
				errorText: {
					color: theme.colors.error,
					marginTop: 4,
					paddingLeft: 16,
				},
				countryInfo: {
					flexDirection: 'row',
					alignItems: 'center',
					gap: 8,
				},
			}),
		[theme, borderColor, shadowStyle],
	);

	return (
		<>
			<BottomSheet
				title={intl.formatMessage(messages.countryOrRegion)}
				visible={isCountryListOpen}
				onClose={() => setIsCountryListOpen(false)}
				isScrollable
			>
				{countries?.map(renderCountryItem)}
			</BottomSheet>

			<Container layout={{ flex: 0 }} style={styles.container}>
				{showLabel && (
					<Text weight="medium" size="xl" style={styles.label}>
						<FormattedMessage {...messages.label} />
					</Text>
				)}

				<Stack direction="horizontal" gap={0} style={styles.inputRow} align="center">
					<Pressable style={styles.countrySelector} onPress={handleCountryPress}>
						<Text>{selectedCountry?.icon}</Text>
						<Text>{selectedCountry?.code}</Text>
						<Icon name="chevron-down" size="sm" />
					</Pressable>

					<TextInput
						ref={textInputRef}
						style={styles.textInput}
						value={displayValue}
						onChangeText={handleTextChange}
						placeholder={intl.formatMessage(messages.placeholder)}
						placeholderTextColor={theme.colors.inputPlaceholder}
						keyboardType="numeric"
						returnKeyType="done"
						maxLength={MAX_PHONE_LENGTH}
						onFocus={() => setIsFocused(true)}
						onBlur={() => setIsFocused(false)}
						{...textInputProps}
					/>
				</Stack>

				{Boolean(displayValue) && !isValid && (
					<Text size="base" style={styles.errorText}>
						<FormattedMessage {...messages.invalidNumber} />
					</Text>
				)}
			</Container>
		</>
	);
};

export default PhoneInput;
export type { CountryCodeData, PhoneValue };
