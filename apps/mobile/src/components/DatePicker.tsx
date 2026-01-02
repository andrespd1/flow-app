import { useState, useMemo, useCallback } from 'react';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from './base/Text';
import { Icon } from './base/Icon';
import { useTheme } from '@src/theme';
import { Container, Stack } from './base';
import { defineMessages, useIntl } from 'react-intl';
import {
	getDeviceDateFormat,
	getDateSegments,
	getPlaceholderSegments,
	formatTime,
	getTimePlaceholder,
	getNextHourInDeviceTimezone,
} from '@src/utils/dateUtils';
import PlatformDatePicker from './PlatformDatePicker';
import type { Theme } from '@src/theme/context/ThemeProvider';

// Types/Interfaces

interface DatePickerProps {
	label?: string;
	value: Date | null;
	onDateChange: (date: Date) => void;
	error?: string;
	disabled?: boolean;
	minimumDate?: Date;
	maximumDate?: Date;
	time?: boolean;
}

// Constants (reusing from Input component)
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

const HIDE_ICONS_AT_SCREEN_WIDTH = 393;

// Messages
const SCOPE = 'flow.components.DatePicker';
const messages = defineMessages({
	label: {
		id: `${SCOPE}.label`,
		defaultMessage: 'Select Date',
	},
});

// Reusable style functions
const getTextColor = (hasValue: boolean, disabled: boolean, theme: Theme) => {
	if (hasValue) {
		return disabled ? theme.colors.textDisabled : theme.colors.textOnBackground;
	}
	return theme.colors.textPlaceholder;
};

const createInputStyles = (
	isFocused: boolean,
	error: string | undefined,
	disabled: boolean,
	theme: Theme,
) => {
	// Determine border color based on state
	let borderColor: string;
	if (error) {
		borderColor = theme.colors.error;
	} else if (isFocused) {
		borderColor = theme.colors.inputFocusBorder;
	} else {
		borderColor = theme.colors.inputBorder;
	}

	const shadowStyle = {
		shadowOpacity: isFocused && !error ? INPUT_SHADOW_CONFIG.focusOpacity : 0,
		elevation: isFocused && !error ? INPUT_SHADOW_CONFIG.focusElevation : 0,
	};

	// Determine icon color based on state
	let iconColor: string;
	if (disabled) {
		iconColor = theme.colors.textDisabled;
	} else if (isFocused) {
		iconColor = borderColor;
	} else {
		iconColor = theme.colors.textTertiary;
	}

	return { borderColor, shadowStyle, iconColor };
};

const createPickerRowStyle = (
	isLeft: boolean,
	isRight: boolean,
	borderColor: string,
	shadowStyle: object,
	disabled: boolean,
	theme: Theme,
) => ({
	flexGrow: isRight && !isLeft ? 0 : 1,
	backgroundColor: disabled ? theme.colors.inputDisabledBg : theme.colors.inputBackground,
	borderTopLeftRadius: isLeft ? INPUT_DIMENSIONS.borderRadius : 0,
	borderBottomLeftRadius: isLeft ? INPUT_DIMENSIONS.borderRadius : 0,
	borderTopRightRadius: isRight ? INPUT_DIMENSIONS.borderRadius : 0,
	borderBottomRightRadius: isRight ? INPUT_DIMENSIONS.borderRadius : 0,
	borderWidth: 1,
	borderColor,
	minHeight: INPUT_DIMENSIONS.minHeight,
	shadowColor: theme.colors.primaryActive,
	shadowOffset: INPUT_SHADOW_CONFIG.shadowOffset,
	shadowRadius: INPUT_SHADOW_CONFIG.shadowRadius,
	...shadowStyle,
});

// Reusable style constants
const SEGMENT_STYLES = {
	paddingHorizontal: 16,
	flexGrow: 1,
	alignItems: 'center' as const,
	justifyContent: 'center' as const,
};

// Custom hooks
const usePickerState = () => {
	const [isFocused, setIsFocused] = useState(false);
	const [isTimeFocused, setIsTimeFocused] = useState(false);
	const [isPickerVisible, setIsPickerVisible] = useState(false);
	const [isTimePickerVisible, setIsTimePickerVisible] = useState(false);

	const focusDate = useCallback(() => {
		setIsFocused(true);
		setIsTimeFocused(false);
	}, []);

	const focusTime = useCallback(() => {
		setIsTimeFocused(true);
		setIsFocused(false);
	}, []);

	const clearFocus = useCallback(() => {
		setIsFocused(false);
		setIsTimeFocused(false);
	}, []);

	return {
		isFocused,
		isTimeFocused,
		isPickerVisible,
		setIsPickerVisible,
		isTimePickerVisible,
		setIsTimePickerVisible,
		focusDate,
		focusTime,
		clearFocus,
	};
};

const useInputStyles = (
	isFocused: boolean,
	isTimeFocused: boolean,
	error: string | undefined,
	disabled: boolean,
	time: boolean,
	theme: Theme,
) => {
	const dateStyles = useMemo(
		() => createInputStyles(isFocused, error, disabled, theme),
		[isFocused, error, disabled, theme],
	);

	const timeStyles = useMemo(
		() => createInputStyles(isTimeFocused, error, disabled, theme),
		[isTimeFocused, error, disabled, theme],
	);

	const inputRowStyle = useMemo(
		() => createPickerRowStyle(true, !time, dateStyles.borderColor, dateStyles.shadowStyle, disabled, theme),
		[time, dateStyles.borderColor, dateStyles.shadowStyle, disabled, theme],
	);

	const timeRowStyle = useMemo(
		() => createPickerRowStyle(false, true, timeStyles.borderColor, timeStyles.shadowStyle, disabled, theme),
		[timeStyles.borderColor, timeStyles.shadowStyle, disabled, theme],
	);

	return {
		dateStyles,
		timeStyles,
		inputRowStyle,
		timeRowStyle,
	};
};

// Event handler factory
const createPickerHandlers = (
	disabled: boolean,
	onDateChange: (date: Date) => void,
	setPickerVisible: (visible: boolean) => void,
	focusHandler: () => void,
	clearFocusHandler: () => void,
) => {
	const handlePress = () => {
		if (disabled) return;
		focusHandler();
		setPickerVisible(true);
	};

	const handleClose = () => {
		setPickerVisible(false);
		clearFocusHandler();
	};

	const handleSelected = (_event: unknown, selectedDate?: Date) => {
		if (Platform.OS === 'android') {
			handleClose();
		}
		if (selectedDate) {
			onDateChange(selectedDate);
		}
	};

	return { handlePress, handleClose, handleSelected };
};

const DatePicker = ({
	label,
	value,
	onDateChange,
	error,
	disabled = false,
	minimumDate,
	maximumDate,
	time = false,
}: DatePickerProps) => {
	const intl = useIntl();
	const { theme } = useTheme();

	// Custom hooks for state management
	const pickerState = usePickerState();
	const inputStyles = useInputStyles(
		pickerState.isFocused,
		pickerState.isTimeFocused,
		error,
		disabled,
		time,
		theme,
	);
	const { width } = useWindowDimensions();

	// Data computations
	const dateFormat = getDeviceDateFormat();

	const dateSegments = useMemo(() => {
		return value ? getDateSegments(value, dateFormat) : getPlaceholderSegments(dateFormat);
	}, [value, dateFormat]);

	const timeDisplay = useMemo(() => {
		return value ? formatTime(value) : getTimePlaceholder();
	}, [value]);

	// Event handlers using factory
	const dateHandlers = useMemo(
		() =>
			createPickerHandlers(
				disabled,
				onDateChange,
				pickerState.setIsPickerVisible,
				pickerState.focusDate,
				pickerState.clearFocus,
			),
		[disabled, onDateChange, pickerState.setIsPickerVisible, pickerState.focusDate, pickerState.clearFocus],
	);

	const timeHandlers = useMemo(
		() =>
			createPickerHandlers(
				disabled,
				onDateChange,
				pickerState.setIsTimePickerVisible,
				pickerState.focusTime,
				pickerState.clearFocus,
			),
		[
			disabled,
			onDateChange,
			pickerState.setIsTimePickerVisible,
			pickerState.focusTime,
			pickerState.clearFocus,
		],
	);

	// Dynamic segment styles
	const segmentStyles = useMemo(
		() => ({
			...SEGMENT_STYLES,
			borderRightColor: pickerState.isFocused ? theme.colors.primary : theme.colors.inputPlaceholder,
		}),
		[pickerState.isFocused, theme.colors.primary, theme.colors.inputPlaceholder],
	);

	// Static styles
	const staticStyles = useMemo(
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
				errorText: {
					color: theme.colors.error,
					marginTop: 4,
					paddingLeft: 16,
				},
				stackFlex: {
					flex: 1,
				},
			}),
		[theme],
	);

	return (
		<>
			<PlatformDatePicker
				visible={pickerState.isPickerVisible}
				value={value ?? getNextHourInDeviceTimezone()}
				mode="date"
				onClose={dateHandlers.handleClose}
				onChange={dateHandlers.handleSelected}
				minimumDate={minimumDate}
				maximumDate={maximumDate}
			/>
			{time && (
				<PlatformDatePicker
					visible={pickerState.isTimePickerVisible}
					value={value ?? getNextHourInDeviceTimezone()}
					mode="time"
					onClose={timeHandlers.handleClose}
					onChange={timeHandlers.handleSelected}
				/>
			)}
			<Container layout={{ flex: 0 }} style={staticStyles.container}>
				{label && (
					<Text weight="medium" size="xl" style={staticStyles.label}>
						{label}
					</Text>
				)}

				<Stack direction="horizontal" gap="xs">
					<Pressable
						style={inputStyles.inputRowStyle}
						onPress={dateHandlers.handlePress}
						disabled={disabled}
						accessibilityRole="button"
						accessibilityLabel={label || intl.formatMessage(messages.label)}
					>
						<Stack
							direction="horizontal"
							align="center"
							gap={0}
							style={staticStyles.stackFlex}
							spacing={{ padding: 'xl' }}
							justify="space-between"
						>
							<Stack direction="horizontal" justify="center" flex gap={0}>
								{dateSegments.map((segment, index) => (
									<View
										key={`${segment}-${index}`}
										style={{
											...segmentStyles,
											borderRightWidth: index < dateSegments.length - 1 ? 1 : 0,
										}}
									>
										<Text
											style={{ color: getTextColor(value !== null, disabled, theme) }}
											weight="medium"
											size="xl"
										>
											{segment}
										</Text>
									</View>
								))}
							</Stack>
							<Icon name="calendar-outline" color={inputStyles.dateStyles.iconColor} />
						</Stack>
					</Pressable>
					{time && (
						<Pressable
							style={inputStyles.timeRowStyle}
							onPress={timeHandlers.handlePress}
							disabled={disabled}
							accessibilityRole="button"
							accessibilityLabel="Select Time"
						>
							<Stack spacing={{ padding: 'xl' }} direction="horizontal" align="center">
								<Text
									style={{ color: getTextColor(value !== null, disabled, theme) }}
									weight="medium"
									size="xl"
								>
									{timeDisplay}
								</Text>
								{width > HIDE_ICONS_AT_SCREEN_WIDTH && (
									<Icon name="time" color={inputStyles.timeStyles.iconColor} />
								)}
							</Stack>
						</Pressable>
					)}
				</Stack>

				{Boolean(error) && (
					<Text size="base" style={staticStyles.errorText}>
						{error}
					</Text>
				)}
			</Container>
		</>
	);
};

export default DatePicker;
export type { DatePickerProps };
