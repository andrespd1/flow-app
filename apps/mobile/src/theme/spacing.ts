/**
 * Spacing scale for consistent padding, margin, and layout spacing
 * For detailed documentation with pixel values, use SpacingReference
 */
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 10,
  lg: 12,
  xl: 16,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
} as const;

export type Spacing = keyof typeof SPACING;

/**
 * Spacing reference object for intellisense - shows all available spacing values
 * Use this in your IDE for quick reference: SpacingReference.
 */
export const SpacingReference = {
  /** 4px - Extra small spacing */
  xs: 'xs' as const,
  /** 8px - Small spacing */
  sm: 'sm' as const,
  /** 10px - Medium spacing */
  md: 'md' as const,
  /** 12px - Large spacing */
  lg: 'lg' as const,
  /** 16px - Extra large spacing */
  xl: 'xl' as const,
  /** 24px - 2x extra large spacing */
  '2xl': '2xl' as const,
  /** 32px - 3x extra large spacing */
  '3xl': '3xl' as const,
  /** 40px - 4x extra large spacing */
  '4xl': '4xl' as const,
  /** 48px - 5x extra large spacing */
  '5xl': '5xl' as const,
} satisfies Record<Spacing, Spacing>;