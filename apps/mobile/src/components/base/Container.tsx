import { useMemo } from 'react';
import { View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, type Spacing } from '@src/theme';

// Types inlined from shared
type FlexDirection = 'row' | 'column' | 'row-reverse' | 'column-reverse';
type JustifyContent = 
  | 'flex-start' 
  | 'flex-end' 
  | 'center' 
  | 'space-between' 
  | 'space-around' 
  | 'space-evenly';
type AlignItems = 
  | 'flex-start' 
  | 'flex-end' 
  | 'center' 
  | 'stretch' 
  | 'baseline';
type SafeAreaEdges = Array<'top' | 'bottom' | 'left' | 'right'>;

// Spacing interface inlined
interface SpacingProps {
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
}

// Layout utility functions inlined
const getFlexValue = (flex?: number | boolean) => {
  if (!flex) return {};
  return typeof flex === 'boolean' ? { flex: 1 } : { flex };
};

const getAlignItems = (align?: string): AlignItems => {
  const alignMap = {
    start: 'flex-start',
    end: 'flex-end',
    left: 'flex-start',
    right: 'flex-end',
    top: 'flex-start', 
    bottom: 'flex-end',
  } as const;
  return (alignMap[align as keyof typeof alignMap] || align) as AlignItems;
};

const getJustifyContent = (justify?: string): JustifyContent => {
  const justifyMap = {
    start: 'flex-start',
    end: 'flex-end',
  } as const;
  return (justifyMap[justify as keyof typeof justifyMap] || justify) as JustifyContent;
};

// Spacing utility function inlined
const getSpacingStyles = (spacing: SpacingProps, themeSpacing: Record<Spacing, number>) => {
	return {
		...(spacing.padding && { padding: themeSpacing[spacing.padding] }),
		...(spacing.paddingVertical && { paddingVertical: themeSpacing[spacing.paddingVertical] }),
		...(spacing.paddingHorizontal && { paddingHorizontal: themeSpacing[spacing.paddingHorizontal] }),
		...(spacing.paddingTop && { paddingTop: themeSpacing[spacing.paddingTop] }),
		...(spacing.paddingBottom && { paddingBottom: themeSpacing[spacing.paddingBottom] }),
		...(spacing.paddingLeft && { paddingLeft: themeSpacing[spacing.paddingLeft] }),
		...(spacing.paddingRight && { paddingRight: themeSpacing[spacing.paddingRight] }),
		...(spacing.margin && { margin: themeSpacing[spacing.margin] }),
		...(spacing.marginVertical && { marginVertical: themeSpacing[spacing.marginVertical] }),
		...(spacing.marginHorizontal && { marginHorizontal: themeSpacing[spacing.marginHorizontal] }),
		...(spacing.marginTop && { marginTop: themeSpacing[spacing.marginTop] }),
		...(spacing.marginBottom && { marginBottom: themeSpacing[spacing.marginBottom] }),
		...(spacing.marginLeft && { marginLeft: themeSpacing[spacing.marginLeft] }),
		...(spacing.marginRight && { marginRight: themeSpacing[spacing.marginRight] }),
	};
};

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
	// Memoize spacing calculations for performance
	const spacingStyles = useMemo(
		() => getSpacingStyles(spacing, theme.spacing),
		[spacing, theme.spacing]
	);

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
