import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '@src/theme';

interface ModalOptionProps {
	onPress: () => void;
	selected?: boolean;
	disabled?: boolean;
	children: React.ReactNode;
	style?: ViewStyle;
	testID?: string;
}

const ModalOption = ({
	onPress,
	selected = false,
	disabled = false,
	children,
	style,
	testID,
}: ModalOptionProps) => {
	const { theme } = useTheme();

	const backgroundColor = selected ? theme.colors.primaryActive : theme.colors.optionInSheetBg;

	return (
		<Pressable
			onPress={onPress}
			disabled={disabled}
			testID={testID}
			style={({ pressed }) => [
				styles.container,
				{
					backgroundColor: pressed ? theme.colors.primaryHover : backgroundColor,
					opacity: disabled ? 0.5 : 1,
				},
				style,
			]}
		>
			{children}
		</Pressable>
	);
};

const styles = StyleSheet.create({
	container: {
		width: '100%',
		minHeight: 48,
		borderRadius: 12,
		padding: 16,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		marginBottom: 8,
	},
});

export default ModalOption;