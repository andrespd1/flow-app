import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme, type Spacing } from '@src/theme';
import { getFlexValue, getAlignItems, getJustifyContent, type SpacingProps, getSpacingStyles } from '@src/components/shared';

interface RowProps {
  readonly children: React.ReactNode;
  
  // Row-specific props
  /** Spacing between children */
  gap?: Spacing;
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
  
  const spacingStyles = getSpacingStyles(spacing, theme.spacing);
  
  const rowStyle: ViewStyle = {
    flexDirection: 'row',
    ...getFlexValue(flex),
    ...(wrap && { flexWrap: 'wrap' }),
    alignItems: getAlignItems(align),
    justifyContent: getJustifyContent(justify),
    ...spacingStyles,
  };
  
  // Add gap between children
  const childrenWithGap = React.Children.map(children, (child, index) => {
    if (index === 0) return child;
    
    return (
      <View style={{ marginLeft: theme.spacing[gap] }}>
        {child}
      </View>
    );
  });
  
  const debugStyle = debug ? {
    borderWidth: 1,
    borderColor: '#0000FF', // Blue for Row
    borderStyle: 'dashed' as const,
  } : {};

  return (
    <View style={[rowStyle, debugStyle, style]}>
      {childrenWithGap}
    </View>
  );
};