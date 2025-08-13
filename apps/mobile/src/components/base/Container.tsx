import React from 'react';
import { View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, type Spacing } from '@src/theme';
import { type FlexDirection, type JustifyContent, type AlignItems, type SafeAreaEdges, getFlexValue, getAlignItems, getJustifyContent, type SpacingProps, getSpacingStyles } from '@src/components/shared';

export const Container = ({
	children,
	safeArea = false,
	safeAreaEdges = ['top', 'bottom'],
	spacing = {},
	layout = {},
	appearance = {},
	center = false,
	centerHorizontal = false,
	centerVertical = false,
	debug = false,
	style,
}: ContainerProps) => {
	const { theme } = useTheme();
	
	const { flex = true, flexDirection = 'column', justifyContent, alignItems } = layout;
	
	// Handle center shortcuts
	let justifyContentValue = justifyContent;
	if (center || centerVertical) {
		justifyContentValue = 'center';
	}

	let alignItemsValue = alignItems;
	if (center || centerHorizontal) {
		alignItemsValue = 'center';
	}
	
	// Calculate spacing styles
	const spacingStyles = getSpacingStyles(spacing, theme.spacing);
	
	const appearanceStyles = React.useMemo(() => ({
		backgroundColor: appearance.backgroundColor || '',
		...(appearance.borderRadius && { borderRadius: theme.spacing[appearance.borderRadius] }),
	}), [appearance, theme.spacing]);

	const containerStyle: ViewStyle = {
		...getFlexValue(flex),
		flexDirection,
		justifyContent: getJustifyContent(justifyContentValue),
		alignItems: getAlignItems(alignItemsValue),
		...spacingStyles,
		...appearanceStyles,
		...(debug && {
			borderWidth: 2,
			borderColor: '#FF0000',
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

// SpacingProps now imported from shared utilities

interface LayoutProps {
	flex?: number | boolean;
	flexDirection?: FlexDirection;
	justifyContent?: JustifyContent;
	alignItems?: AlignItems;
}

interface AppearanceProps {
	backgroundColor?: string;
	borderRadius?: Spacing;
}

interface ContainerProps {
	children?: React.ReactNode;
	safeArea?: boolean;
	safeAreaEdges?: SafeAreaEdges;
	spacing?: SpacingProps;
	layout?: LayoutProps;
	appearance?: AppearanceProps;
	center?: boolean;
	centerHorizontal?: boolean;
	centerVertical?: boolean;
	debug?: boolean;
	style?: ViewStyle;
}
