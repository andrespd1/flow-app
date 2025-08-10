import React from 'react';
import { View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SPACING, Spacing } from '../../theme';

interface ContainerProps {
	children?: React.ReactNode;

	// Safe Area
	safeArea?: boolean;
	safeAreaEdges?: Array<'top' | 'bottom' | 'left' | 'right'>;

	// Spacing
	padding?: Spacing;
	paddingVertical?: Spacing;
	paddingHorizontal?: Spacing;
	paddingTop?: Spacing;
	paddingBottom?: Spacing;
	paddingLeft?: Spacing;
	paddingRight?: Spacing;

	margin?: Spacing;
	marginVertical?: Spacing;
	marginHorizontal?: Spacing;
	marginTop?: Spacing;
	marginBottom?: Spacing;
	marginLeft?: Spacing;
	marginRight?: Spacing;

	// Layout
	flex?: number | boolean;
	flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
	justifyContent?: 'flex-start' | 'flex-end' | 'center' | 'space-between' | 'space-around' | 'space-evenly';
	alignItems?: 'flex-start' | 'flex-end' | 'center' | 'stretch' | 'baseline';

	// Appearance
	backgroundColor?: string;
	borderRadius?: Spacing;

	// Shortcuts
	center?: boolean;
	centerHorizontal?: boolean;
	centerVertical?: boolean;

	// Debug
	debug?: boolean;

	// Custom style override
	style?: ViewStyle;
}

export const Container = ({
	children,

	// Safe Area props
	safeArea = false,
	safeAreaEdges = ['top', 'bottom'],

	// Spacing props
	padding,
	paddingVertical,
	paddingHorizontal,
	paddingTop,
	paddingBottom,
	paddingLeft,
	paddingRight,

	margin,
	marginVertical,
	marginHorizontal,
	marginTop,
	marginBottom,
	marginLeft,
	marginRight,

	// Layout props
	flex = true,
	flexDirection = 'column',
	justifyContent,
	alignItems,

	// Appearance props
	backgroundColor = '',
	borderRadius,

	// Shortcuts
	center = false,
	centerHorizontal = false,
	centerVertical = false,

	// Debug
	debug = false,

	style,
}: ContainerProps) => {
	// Extract nested ternary operations using if/else
	let flexValue: number | undefined;
	if (typeof flex === 'boolean') {
		flexValue = flex ? 1 : undefined;
	} else {
		flexValue = flex;
	}

	let justifyContentValue = justifyContent;
	if (center || centerVertical) {
		justifyContentValue = 'center';
	}

	let alignItemsValue = alignItems;
	if (center || centerHorizontal) {
		alignItemsValue = 'center';
	}

	const containerStyle: ViewStyle = {
		// Flex
		flex: flexValue,
		flexDirection,

		// Alignment - shortcuts override individual props
		justifyContent: justifyContentValue,
		alignItems: alignItemsValue,

		// Spacing
		...(padding && { padding: SPACING[padding] }),
		...(paddingVertical && { paddingVertical: SPACING[paddingVertical] }),
		...(paddingHorizontal && { paddingHorizontal: SPACING[paddingHorizontal] }),
		...(paddingTop && { paddingTop: SPACING[paddingTop] }),
		...(paddingBottom && { paddingBottom: SPACING[paddingBottom] }),
		...(paddingLeft && { paddingLeft: SPACING[paddingLeft] }),
		...(paddingRight && { paddingRight: SPACING[paddingRight] }),

		...(margin && { margin: SPACING[margin] }),
		...(marginVertical && { marginVertical: SPACING[marginVertical] }),
		...(marginHorizontal && { marginHorizontal: SPACING[marginHorizontal] }),
		...(marginTop && { marginTop: SPACING[marginTop] }),
		...(marginBottom && { marginBottom: SPACING[marginBottom] }),
		...(marginLeft && { marginLeft: SPACING[marginLeft] }),
		...(marginRight && { marginRight: SPACING[marginRight] }),

		// Appearance
		backgroundColor,
		...(borderRadius && { borderRadius: SPACING[borderRadius] }),

		// Debug
		...(debug && {
			borderWidth: 1,
			borderColor: 'red',
			borderStyle: 'dashed',
		}),
	};

	const Wrapper = safeArea ? SafeAreaView : View;
	const wrapperProps = safeArea ? { edges: safeAreaEdges } : {};

	return (
		<Wrapper style={[containerStyle, style]} {...wrapperProps}>
			{children}
		</Wrapper>
	);
};
