import { Pressable } from 'react-native';
import { Text } from './base';
import { useTheme } from '@src/theme';

interface ChipProps {
	label: string;
	isSelected: boolean;
	onPress: () => void;
}

const Chip = ({ label, isSelected, onPress }: ChipProps) => {
	const { theme } = useTheme();

	return (
		<Pressable
			style={[
				{
					paddingHorizontal: 16,
					paddingVertical: 4,
					borderRadius: 14,
					alignSelf: 'flex-start',
				},
				{ backgroundColor: isSelected ? theme.colors.primaryActive : theme.colors.surfaceVariant },
			]}
			onPress={onPress}
		>
			<Text numberOfLines={1}>{label}</Text>
		</Pressable>
	);
};

export default Chip;
