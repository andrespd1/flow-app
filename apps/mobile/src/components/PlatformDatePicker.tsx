import { View, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '@src/theme';
import BottomSheet from './BottomSheet';
import Button from './Button';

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

	// Common DateTimePicker props
	const commonProps = {
		value,
		mode,
		onChange,
		minimumDate,
		maximumDate,
	};

	// iOS implementation with BottomSheet
	if (Platform.OS === 'ios') {
		return (
			<BottomSheet visible={visible} onClose={onClose}>
				<View style={{ justifyContent: 'center', alignItems: 'center', gap: 12 }}>
					<DateTimePicker {...commonProps} display="spinner" textColor={theme.colors.textOnBackground} />
					<Button onPress={onClose}>Select</Button>
				</View>
			</BottomSheet>
		);
	}

	// Android implementation - calendar for date, default for time
	return visible ? (
		<DateTimePicker {...commonProps} display={mode === 'date' ? 'calendar' : 'default'} />
	) : null;
};

export default PlatformDatePicker;
export type { PlatformDatePickerProps };
