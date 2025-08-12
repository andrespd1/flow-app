import React from 'react';
import { View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, type Spacing, type FlexDirection, type JustifyContent, type AlignItems, type SafeAreaEdges } from '../../theme';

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
	const { theme } = useTheme();
	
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
		...(padding && { padding: theme.spacing[padding] }),
		...(paddingVertical && { paddingVertical: theme.spacing[paddingVertical] }),
		...(paddingHorizontal && { paddingHorizontal: theme.spacing[paddingHorizontal] }),
		...(paddingTop && { paddingTop: theme.spacing[paddingTop] }),
		...(paddingBottom && { paddingBottom: theme.spacing[paddingBottom] }),
		...(paddingLeft && { paddingLeft: theme.spacing[paddingLeft] }),
		...(paddingRight && { paddingRight: theme.spacing[paddingRight] }),

		...(margin && { margin: theme.spacing[margin] }),
		...(marginVertical && { marginVertical: theme.spacing[marginVertical] }),
		...(marginHorizontal && { marginHorizontal: theme.spacing[marginHorizontal] }),
		...(marginTop && { marginTop: theme.spacing[marginTop] }),
		...(marginBottom && { marginBottom: theme.spacing[marginBottom] }),
		...(marginLeft && { marginLeft: theme.spacing[marginLeft] }),
		...(marginRight && { marginRight: theme.spacing[marginRight] }),

		// Appearance
		backgroundColor,
		...(borderRadius && { borderRadius: theme.spacing[borderRadius] }),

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

interface ContainerProps {
	children?: React.ReactNode;

	// Safe Area
	safeArea?: boolean;
	safeAreaEdges?: SafeAreaEdges;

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
	flexDirection?: FlexDirection;
	justifyContent?: JustifyContent;
	alignItems?: AlignItems;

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
