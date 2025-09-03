/**
 * Spacing scale for consistent padding, margin, and layout spacing
 * For detailed documentation with pixel values, use SpacingReference
 */
export const SPACING = {
	xxs: 2,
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

/**
 * Spacing scale values for consistent padding, margin, and layout spacing.
 *
 * Available values:
 * - `'xss'` - 2px (Extra extra small)
 * - `'xs'` - 4px (Extra small)
 * - `'sm'` - 8px (Small)
 * - `'md'` - 10px (Medium)
 * - `'lg'` - 12px (Large)
 * - `'xl'` - 16px (Extra large)
 * - `'2xl'` - 24px (2x extra large)
 * - `'3xl'` - 32px (3x extra large)
 * - `'4xl'` - 40px (4x extra large)
 * - `'5xl'` - 48px (5x extra large)
 */
export type Spacing = keyof typeof SPACING;
