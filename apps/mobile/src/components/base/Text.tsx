import React from 'react';
import { Text as RNText, TextProps, StyleSheet } from 'react-native';
import { FONT_SIZES, FONT_WEIGHTS, FontSize, FontWeight } from '../../theme';

interface CustomTextProps extends TextProps {
	weight?: FontWeight;
	size?: FontSize;
	align?: 'left' | 'center' | 'right' | 'justify';
}

export const Text = ({ style, weight = 'regular', size = 'md', align, ...props }: CustomTextProps) => {
	const fontFamily = FONT_WEIGHTS[weight];
	const fontSize = FONT_SIZES[size];

	return <RNText style={[styles.text, { fontFamily, fontSize, textAlign: align }, style]} {...props} />;
};

const styles = StyleSheet.create({
	text: {
		fontFamily: FONT_WEIGHTS.regular,
		fontSize: FONT_SIZES.md,
		color: '#ffffff', // Default text color for dark theme
	},
});
