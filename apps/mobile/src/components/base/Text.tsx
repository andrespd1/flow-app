import React from 'react';
import { Text as RNText, TextProps } from 'react-native';
import { useTheme, type FontSize, type FontWeight } from '@theme/index';

interface CustomTextProps extends TextProps {
	weight?: FontWeight;
	size?: FontSize;
	align?: 'left' | 'center' | 'right' | 'justify';
}

export const Text = ({ style, weight = 'regular', size = 'md', align, ...props }: CustomTextProps) => {
	const { theme } = useTheme();

	const textStyle = {
		fontFamily: theme.typography.weights[weight],
		fontSize: theme.typography.sizes[size],
		color: theme.colors.textOnBackground,
		...(align && { textAlign: align }),
	};

	return <RNText style={[textStyle, style]} {...props} />;
};
