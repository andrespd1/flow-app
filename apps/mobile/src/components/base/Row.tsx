import { useMemo } from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme, type Spacing } from '@src/theme';
import {
	getFlexValue,
	getAlignItems,
	getJustifyContent,
	type SpacingProps,
	getSpacingStyles,
} from '@src/components/shared';

interface RowProps {
	readonly children: React.ReactNode;

	// Row-specific props
	/** Spacing between children */
	gap?: Spacing | 0;
	/** Vertical alignment of children */
	align?: 'top' | 'center' | 'bottom' | 'stretch';
	/** Horizontal distribution of children */
	justify?: 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly';

	// Container spacing (consistent with other layout components)
	spacing?: SpacingProps;

	// Layout
	flex?: number | boolean;
	wrap?: boolean;

	// Debug
	debug?: boolean;

	// Style override
	style?: ViewStyle;
}

export const Row = ({
	children,
	gap = 'md',
	align = 'top',
	justify = 'start',
	spacing = {},
	flex,
	wrap = false,
	debug = false,
	style,
}: RowProps) => {
	const { theme } = useTheme();

	// Call hooks 
	const spacingStyles = getSpacingStyles(spacing, theme.spacing);

	// Memoize style calculations for performance
	const containerStyle = useMemo(() => {
		const gapValue = gap === 0 ? 0 : theme.spacing[gap];

		const rowStyle: ViewStyle = {
			flexDirection: 'row',
			...getFlexValue(flex),
			...(wrap && { flexWrap: 'wrap' }),
			alignItems: getAlignItems(align),
			justifyContent: getJustifyContent(justify),
			// Use native gap property instead of wrapping children in Views
			gap: gapValue,
			...spacingStyles,
		};

		const debugStyle = debug
			? {
					borderWidth: 1,
					borderColor: '#0000FF', // Blue for Row
					borderStyle: 'dashed' as const,
			  }
			: {};

		return [rowStyle, debugStyle, style];
	}, [theme.spacing, gap, align, justify, spacingStyles, flex, wrap, debug, style]);

	return <View style={containerStyle}>{children}</View>;
};
