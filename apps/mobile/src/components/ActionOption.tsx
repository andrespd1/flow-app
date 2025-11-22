import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '@src/theme';
import { Stack, Text, Icon } from './base';
import { IconLibrary, IconSize } from './base/Icon';

interface ActionOptionProps {
	label: string;
	onPress: () => void;
	icon?: {
		name: string;
		library?: IconLibrary;
		size?: IconSize | number;
	};
	color?: string;
	disabled?: boolean;
	style?: ViewStyle;
	testID?: string;
}

const ActionOption = ({
	label,
	onPress,
	icon,
	color,
	disabled = false,
	style,
	testID,
}: ActionOptionProps) => {
	const { theme } = useTheme();

	const textColor = color || theme.colors.textOnSurface;
	const iconColor = color || theme.colors.textOnSurface;

	return (
		<Pressable
			onPress={onPress}
			disabled={disabled}
			testID={testID}
			style={({ pressed }) => [
				styles.container,
				{
					backgroundColor: pressed ? theme.colors.primaryHover : theme.colors.optionInSheetBg,
					opacity: disabled ? 0.5 : 1,
				},
				style,
			]}
		>
			<Stack direction="horizontal" align="center" gap="md">
				{icon && (
					<Icon
						name={icon.name}
						library={icon.library || 'feather'}
						size={icon.size || 'lg'}
						color={iconColor}
					/>
				)}
				<Text size="lg" weight="medium" style={{ color: textColor }}>
					{label}
				</Text>
			</Stack>
		</Pressable>
	);
};

const styles = StyleSheet.create({
	container: {
		borderRadius: 12,
		padding: 16,
	},
});

export default ActionOption;
export type { ActionOptionProps };
