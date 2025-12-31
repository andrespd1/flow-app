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
	backgroundColor?: string;
	selected?: boolean;
	disabled?: boolean;
	marginBottom?: number;
	style?: ViewStyle;
	testID?: string;
}

const ActionOption = ({
	label,
	onPress,
	icon,
	color,
	backgroundColor,
	selected = false,
	disabled = false,
	marginBottom = 0,
	style,
	testID,
}: Readonly<ActionOptionProps>) => {
	const { theme } = useTheme();

	const getTextColor = () => {
		if (selected) return theme.colors.actionOption.textSelected;
		return color || theme.colors.textOnSurface;
	};

	const getIconColor = () => {
		if (selected) return theme.colors.actionOption.textSelected;
		return color || theme.colors.textOnSurface;
	};

	const getBackgroundColor = (pressed: boolean) => {
		if (selected) return theme.colors.actionOption.backgroundSelected;
		if (pressed) {
			// Determine which pressed color to use based on the background
			if (backgroundColor === theme.colors.surface) {
				return theme.colors.actionOption.backgroundSurfacePressed;
			}
			return theme.colors.actionOption.backgroundSheetPressed;
		}
		return backgroundColor || theme.colors.actionOption.backgroundSheet;
	};

	const textColor = getTextColor();
	const iconColor = getIconColor();

	return (
		<Pressable
			onPress={onPress}
			disabled={disabled}
			testID={testID}
			style={({ pressed }) => [
				styles.container,
				{
					backgroundColor: getBackgroundColor(pressed),
					opacity: disabled ? 0.5 : 1,
					marginBottom,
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
		width: '100%',
		minHeight: 48,
		borderRadius: 12,
		padding: 16,
	},
});

export default ActionOption;
export type { ActionOptionProps };
