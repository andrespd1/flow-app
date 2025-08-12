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

export type FontSize = keyof typeof FONT_SIZES;
export type FontWeight = keyof typeof FONT_WEIGHTS;

/**
 * Font size reference object for intellisense - shows all available font sizes
 * Use this in your IDE for quick reference: FontSizeReference.
 */
export const FontSizeReference = {
	/** 8px - Extra small text */
	xs: 'xs' as const,
	/** 10px - Small text */
	sm: 'sm' as const,
	/** 11px - Extra small 2 text */
	xs2: 'xs2' as const,
	/** 12px - Base size text */
	base: 'base' as const,
	/** 14px - Medium text (default) */
	md: 'md' as const,
	/** 15px - Large text */
	lg: 'lg' as const,
	/** 16px - Extra large text */
	xl: 'xl' as const,
	/** 17px - Extra large 2 text */
	xl2: 'xl2' as const,
	/** 18px - 2x extra large text */
	'2xl': '2xl' as const,
	/** 20px - 3x extra large text */
	'3xl': '3xl' as const,
	/** 24px - 4x extra large text */
	'4xl': '4xl' as const,
	/** 28px - 5x extra large text */
	'5xl': '5xl' as const,
	/** 32px - 6x extra large text */
	'6xl': '6xl' as const,
} satisfies Record<FontSize, FontSize>;
