/**
 * Component-specific constants and dimensions
 */

export const BUTTON_DIMENSIONS = {
	maxHeight: 48,
	width: 285,
	borderRadius: 12,
} as const;

export const ICON_SIZES = {
	xs: 12,
	sm: 16,
	md: 20,
	lg: 24,
	xl: 28,
	'2xl': 32,
	'3xl': 36,
	'4xl': 40,
} as const;

export type ButtonDimensions = typeof BUTTON_DIMENSIONS;
export type IconSize = keyof typeof ICON_SIZES;