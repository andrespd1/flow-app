import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme, type Spacing } from '@src/theme';
import { getFlexValue, getAlignItems, getJustifyContent, type SpacingProps, getSpacingStyles } from '@src/components/shared';

interface StackProps {
  readonly children: React.ReactNode;
  
  // Stack-specific props
  /** Spacing between children */
  gap?: Spacing;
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
  
  const isHorizontal = direction === 'horizontal';
  const gapValue = theme.spacing[gap];
  const spacingStyles = getSpacingStyles(spacing, theme.spacing);
  
  const stackStyle: ViewStyle = {
    flexDirection: isHorizontal ? 'row' : 'column',
    ...getFlexValue(flex),
    ...(wrap && { flexWrap: 'wrap' }),
    ...(align && { alignItems: getAlignItems(align) }),
    ...(justify && { justifyContent: getJustifyContent(justify) }),
    ...spacingStyles,
  };
  
  // Add spacing between children
  const childrenWithSpacing = React.Children.map(children, (child, index) => {
    if (index === 0) return child;
    
    const gapStyle = isHorizontal 
      ? { marginLeft: gapValue }
      : { marginTop: gapValue };
      
    return (
      <View style={gapStyle}>
        {child}
      </View>
    );
  });
  
  const debugStyle = debug ? {
    borderWidth: 1,
    borderColor: '#00FF00', // Green for Stack
    borderStyle: 'dashed' as const,
  } : {};

  return (
    <View style={[stackStyle, debugStyle, style]}>
      {childrenWithSpacing}
    </View>
  );
};