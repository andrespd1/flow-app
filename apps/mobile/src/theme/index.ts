// Only export ThemeProvider and useTheme - force usage through context
export * from './context';

// Export types for component interfaces
export type { Spacing } from './spacing';
export type { FontSize, FontWeight } from './typography';
export type { FlexDirection, JustifyContent, AlignItems, SafeAreaEdges } from './layout';

// Export reference objects for better intellisense
export { SpacingReference } from './spacing';
export { FontSizeReference } from './typography';
