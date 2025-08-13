/**
 * Shared layout types and utilities for consistent flexbox properties across components
 */

export type FlexDirection = 'row' | 'column' | 'row-reverse' | 'column-reverse';

export type JustifyContent = 
  | 'flex-start' 
  | 'flex-end' 
  | 'center' 
  | 'space-between' 
  | 'space-around' 
  | 'space-evenly';

export type AlignItems = 
  | 'flex-start' 
  | 'flex-end' 
  | 'center' 
  | 'stretch' 
  | 'baseline';

export type SafeAreaEdges = Array<'top' | 'bottom' | 'left' | 'right'>;

/**
 * Utility functions for layout calculations
 */
export const getFlexValue = (flex?: number | boolean) => {
  if (!flex) return {};
  return typeof flex === 'boolean' ? { flex: 1 } : { flex };
};

export const getAlignItems = (align?: string): AlignItems => {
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

export const getJustifyContent = (justify?: string): JustifyContent => {
  const justifyMap = {
    start: 'flex-start',
    end: 'flex-end',
  } as const;
  return (justifyMap[justify as keyof typeof justifyMap] || justify) as JustifyContent;
};