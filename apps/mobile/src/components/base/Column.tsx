import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme, type Spacing } from '@src/theme';
import { getFlexValue, getAlignItems, getJustifyContent, type SpacingProps, getSpacingStyles } from '@src/components/shared';

interface ColumnProps {
  readonly children: React.ReactNode;
  
  // Column-specific props
  /** Spacing between children */
  gap?: Spacing;
  /** Horizontal alignment of children */
  align?: 'left' | 'center' | 'right' | 'stretch';
  /** Vertical distribution of children */
  justify?: 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly';
  
  // Container spacing (consistent with other layout components)
  spacing?: SpacingProps;
  
  // Layout
  flex?: number | boolean;
  
  // Debug
  debug?: boolean;
  
  // Style override
  style?: ViewStyle;
}

export const Column = ({
  children,
  gap = 'md',
  align = 'stretch',
  justify = 'start',
  spacing = {},
  flex,
  debug = false,
  style,
}: ColumnProps) => {
  const { theme } = useTheme();
  
  const spacingStyles = getSpacingStyles(spacing, theme.spacing);
  
  const columnStyle: ViewStyle = {
    flexDirection: 'column',
    ...getFlexValue(flex),
    alignItems: getAlignItems(align),
    justifyContent: getJustifyContent(justify),
    ...spacingStyles,
  };
  
  // Add gap between children
  const childrenWithGap = React.Children.map(children, (child, index) => {
    if (index === 0) return child;
    
    return (
      <View style={{ marginTop: theme.spacing[gap] }}>
        {child}
      </View>
    );
  });
  
  const debugStyle = debug ? {
    borderWidth: 1,
    borderColor: '#FF00FF', // Magenta for Column
    borderStyle: 'dashed' as const,
  } : {};

  return (
    <View style={[columnStyle, debugStyle, style]}>
      {childrenWithGap}
    </View>
  );
};