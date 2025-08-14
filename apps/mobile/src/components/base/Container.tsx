import { useMemo } from 'react';
import { View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, type Spacing } from '@src/theme';
import {
	type FlexDirection,
	type JustifyContent,
	type AlignItems,
	type SafeAreaEdges,
	getFlexValue,
	getAlignItems,
	getJustifyContent,
	type SpacingProps,
	getSpacingStyles,
} from '@src/components/shared';

interface LayoutProps {
	flex?: number | boolean;
	flexDirection?: FlexDirection;
	justifyContent?: JustifyContent;
	alignItems?: AlignItems;
}

interface AppearanceProps {
	backgroundColor?: string;
	borderRadius?: Spacing;
	borderWidth?: number;
	borderColor?: string;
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
	
	// Call hooks at the top level to avoid Rules of Hooks violations
	const spacingStyles = getSpacingStyles(spacing, theme.spacing);

	// Memoized computed values for better performance
	const layoutConfig = useMemo(() => {
		const { flex = true, flexDirection = 'column', justifyContent, alignItems } = layout;
		
		// Functional approach for center shortcuts (no mutations)
		const resolvedJustifyContent = center || centerVertical ? 'center' : justifyContent;
		const resolvedAlignItems = center || centerHorizontal ? 'center' : alignItems;

		return {
			flex,
			flexDirection,
			justifyContent: resolvedJustifyContent,
			alignItems: resolvedAlignItems,
		};
	}, [layout, center, centerHorizontal, centerVertical]);

	// Memoized appearance styles
	const appearanceStyles = useMemo(() => ({
		backgroundColor: appearance.backgroundColor ?? '',
		...(appearance.borderRadius && { 
			borderRadius: theme.spacing[appearance.borderRadius] 
		}),
		...(appearance.borderWidth && {
			borderWidth: appearance.borderWidth,
			borderColor: appearance.borderColor ?? theme.colors.inputBorder,
		}),
	}), [appearance, theme.spacing, theme.colors.inputBorder]);

	// Memoized final container style 
	const containerStyle = useMemo((): ViewStyle => ({
		...getFlexValue(layoutConfig.flex),
		flexDirection: layoutConfig.flexDirection,
		justifyContent: getJustifyContent(layoutConfig.justifyContent),
		alignItems: getAlignItems(layoutConfig.alignItems),
		...spacingStyles,
		...appearanceStyles,
		// Inline debug styles 
		...(debug && {
			borderWidth: 2,
			borderColor: '#FF0000',
			borderStyle: 'dashed' as const,
		}),
	}), [layoutConfig, spacingStyles, appearanceStyles, debug]);

	const WrapperComponent = safeArea ? SafeAreaView : View;
	const wrapperProps = safeArea ? { edges: safeAreaEdges } : {};

	return (
		<WrapperComponent style={[containerStyle, style]} {...wrapperProps}>
			{children}
		</WrapperComponent>
	);
};
