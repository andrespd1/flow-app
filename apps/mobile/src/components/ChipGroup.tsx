import { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Container, Text } from './base';
import Chip from './Chip';

interface ChipOption {
	label: string;
	value: string;
}

interface ChipGroupProps {
	options: ChipOption[];
	mode: 'single' | 'multiple';
	value: string | string[];
	onChange: (value: string | string[]) => void;
	label?: string;
	showLabel?: boolean;
	gap?: number;
	justify: 'flex-start' | 'space-between' | 'center' | undefined;
}

const ChipGroup = ({
	options,
	mode,
	value,
	onChange,
	label,
	showLabel = true,
	gap = 8,
	justify,
}: ChipGroupProps) => {
	const handleChipPress = (chipValue: string) => {
		if (mode === 'single') {
			// Single selection: set the new value
			onChange(chipValue);
		} else {
			// Multiple selection: toggle the value in the array
			const currentValues = Array.isArray(value) ? value : [];
			const isSelected = currentValues.includes(chipValue);

			if (isSelected) {
				// Remove from selection
				onChange(currentValues.filter((v) => v !== chipValue));
			} else {
				// Add to selection
				onChange([...currentValues, chipValue]);
			}
		}
	};

	const isChipSelected = (chipValue: string): boolean => {
		if (mode === 'single') {
			return value === chipValue;
		}
		return Array.isArray(value) && value.includes(chipValue);
	};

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
				chipsContainer: {
					flexDirection: 'row',
					flexWrap: 'wrap',
					width: '100%',
					gap,
					justifyContent: justify,
				},
			}),
		[gap, justify],
	);

	return (
		<Container layout={{ flex: 0 }} style={styles.container}>
			{showLabel && label && (
				<Text weight="medium" size="xl" style={styles.label}>
					{label}
				</Text>
			)}

			<View style={styles.chipsContainer}>
				{options?.map((option) => (
					<Chip
						key={option.value}
						label={option.label}
						isSelected={isChipSelected(option.value)}
						onPress={() => handleChipPress(option.value)}
					/>
				))}
			</View>
		</Container>
	);
};

export default ChipGroup;
