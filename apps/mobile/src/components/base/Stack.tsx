import React, { useMemo } from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme, type Spacing } from '@src/theme';

// Types inlined from shared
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

interface StackProps {
	readonly children: React.ReactNode;

	// Stack-specific props
	/** Spacing between children */
	gap?: Spacing | 0;
	/** Stack direction */
	direction?: 'vertical' | 'horizontal';

	// Container spacing (consistent with other layout components)
	spacing?: SpacingProps;

	// Alignment
	align?: 'start' | 'center' | 'end' | 'stretch';
	justify?: 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly';

	// Layout
	flex?: number | boolean;
	wrap?: boolean;

	// Debug
	debug?: boolean;

	// Style override
	style?: ViewStyle;
}

export const Stack = ({
	children,
	gap = 'md',
	direction = 'vertical',
	spacing = {},
	align,
	justify,
	flex,
	wrap = false,
	debug = false,
	style,
}: StackProps) => {
	const { theme } = useTheme();

	// Call hooks at top level - memoize spacing calculations
	const spacingStyles = useMemo(
		() => getSpacingStyles(spacing, theme.spacing),
		[spacing, theme.spacing]
	);

	// Memoize style calculations for performance (base component used frequently)
	const containerStyle = useMemo(() => {
		const gapValue = gap === 0 ? 0 : theme.spacing[gap];
		const isHorizontal = direction === 'horizontal';

		const stackStyle: ViewStyle = {
			flexDirection: isHorizontal ? 'row' : 'column',
			...getFlexValue(flex),
			...(wrap && { flexWrap: 'wrap' }),
			...(align && { alignItems: getAlignItems(align) }),
			...(justify && { justifyContent: getJustifyContent(justify) }),
			gap: gapValue,
			...spacingStyles,
		};

		const debugStyle = debug
			? {
					borderWidth: 1,
					borderColor: '#00FF00', // Green for Stack
					borderStyle: 'dashed' as const,
			  }
			: {};

		return [stackStyle, debugStyle, style];
	}, [theme.spacing, gap, direction, align, justify, spacingStyles, flex, wrap, debug, style]);

	return <View style={containerStyle}>{children}</View>;
};