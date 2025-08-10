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

export const FONT_WEIGHTS = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export type FontSize = keyof typeof FONT_SIZES;
export type FontWeight = keyof typeof FONT_WEIGHTS;