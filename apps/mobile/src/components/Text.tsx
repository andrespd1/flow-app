import React from 'react';
import { Text as RNText, TextProps, StyleSheet } from 'react-native';

interface CustomTextProps extends TextProps {
	weight?: 'regular' | 'medium' | 'semibold' | 'bold';
}

export const Text: React.FC<CustomTextProps> = ({
	style,
	weight = 'regular',
	...props
}) => {
	const fontFamily = {
		regular: 'Inter_400Regular',
		medium: 'Inter_500Medium',
		semibold: 'Inter_600SemiBold',
		bold: 'Inter_700Bold',
	}[weight];

	return (
		<RNText
			style={[styles.text, { fontFamily }, style]}
			{...props}
		/>
	);
};

const styles = StyleSheet.create({
	text: {
		fontFamily: 'Inter_400Regular',
		color: '#ffffff', // Default text color for dark theme
	},
});