/**
 * Shared layout types for consistent flexbox properties across components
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