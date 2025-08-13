/**
 * Font size scale for consistent typography across the app
 * For detailed documentation with pixel values, use FontSizeReference
 */
export const FONT_SIZES = {
	xs: 8,
	sm: 10,
	xs2: 11,
	base: 12,
	md: 14,
	lg: 15,
	xl: 16,
	xl2: 17,
	'2xl': 18,
	'3xl': 20,
	'4xl': 24,
	'5xl': 28,
	'6xl': 32,
} as const;

/**
 * Font weight variants using Inter font family
 * For detailed documentation with font names, use FontWeightReference
 */
export const FONT_WEIGHTS = {
	regular: 'Inter_400Regular',
	medium: 'Inter_500Medium',
	semibold: 'Inter_600SemiBold',
	bold: 'Inter_700Bold',
} as const;

/**
 * Font size scale values for consistent typography across the app.
 * 
 * Available values:
 * - `'xs'` - 8px (Extra small)
 * - `'sm'` - 10px (Small)
 * - `'xs2'` - 11px (Extra small 2)
 * - `'base'` - 12px (Base size)
 * - `'md'` - 14px (Medium - default)
 * - `'lg'` - 15px (Large)
 * - `'xl'` - 16px (Extra large)
 * - `'xl2'` - 17px (Extra large 2)
 * - `'2xl'` - 18px (2x extra large)
 * - `'3xl'` - 20px (3x extra large)
 * - `'4xl'` - 24px (4x extra large)
 * - `'5xl'` - 28px (5x extra large)
 * - `'6xl'` - 32px (6x extra large)
 */
export type FontSize = keyof typeof FONT_SIZES;

/**
 * Font weight variants using Inter font family.
 * 
 * Available values:
 * - `'regular'` - Inter_400Regular (Regular weight)
 * - `'medium'` - Inter_500Medium (Medium weight)
 * - `'semibold'` - Inter_600SemiBold (Semi-bold weight)
 * - `'bold'` - Inter_700Bold (Bold weight)
 */
export type FontWeight = keyof typeof FONT_WEIGHTS;
