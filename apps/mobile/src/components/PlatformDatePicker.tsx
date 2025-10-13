import { View, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '@src/theme';
import BottomSheet from './BottomSheet';
import Button from './Button';
import { useState, useEffect } from 'react';

interface PlatformDatePickerProps {
	visible: boolean;
	value: Date;
	mode?: 'date' | 'time';
	onClose: () => void;
	onChange: (event: any, selectedDate?: Date) => void;
	minimumDate?: Date;
	maximumDate?: Date;
}

const PlatformDatePicker = ({
	visible,
	value,
	mode = 'date',
	onClose,
	onChange,
	minimumDate,
	maximumDate,
}: PlatformDatePickerProps) => {
	const { theme } = useTheme();

	// Internal state for iOS to handle confirm pattern
	const [internalValue, setInternalValue] = useState(value);

	// Keep internal value in sync with external value prop
	useEffect(() => {
		setInternalValue(value);
	}, [value]);

	// Handle internal value changes (during user interaction)
	const handleInternalChange = (_event: any, selectedDate?: Date) => {
		if (selectedDate) {
			setInternalValue(selectedDate);
		}
	};

	// Handle confirm action (iOS only)
	const handleConfirm = () => {
		onChange(null, internalValue);
		onClose();
	};

	// Common DateTimePicker props
	const commonProps = {
		mode,
		minimumDate,
		maximumDate,
	};

	// iOS implementation with BottomSheet
	if (Platform.OS === 'ios') {
		return (
			<BottomSheet visible={visible} onClose={onClose}>
				<View style={{ justifyContent: 'center', alignItems: 'center', gap: 12 }}>
					<DateTimePicker
						{...commonProps}
						value={internalValue}
						onChange={handleInternalChange}
						display="spinner"
						textColor={theme.colors.textOnBackground}
					/>
					<Button onPress={handleConfirm}>Select</Button>
				</View>
			</BottomSheet>
		);
	}

	// Android implementation - calendar for date, default for time
	return visible ? (
		<DateTimePicker
			{...commonProps}
			value={value}
			onChange={onChange}
			display={mode === 'date' ? 'calendar' : 'default'}
		/>
	) : null;
};

export default PlatformDatePicker;
export type { PlatformDatePickerProps };
