import React from 'react';
import type { Spacing } from '@src/theme';

/**
 * Shared spacing properties interface for consistent padding and margin across components
 */
export interface SpacingProps {
	padding?: Spacing;
	paddingVertical?: Spacing;
	paddingHorizontal?: Spacing;
	paddingTop?: Spacing;
	paddingBottom?: Spacing;
	paddingLeft?: Spacing;
	paddingRight?: Spacing;
	margin?: Spacing;
	marginVertical?: Spacing;
	marginHorizontal?: Spacing;
	marginTop?: Spacing;
	marginBottom?: Spacing;
	marginLeft?: Spacing;
	marginRight?: Spacing;
}

/**
 * Utility function to generate spacing styles from SpacingProps
 */
export const getSpacingStyles = (spacing: SpacingProps, themeSpacing: Record<Spacing, number>) => {
	return React.useMemo(() => ({
		...(spacing.padding && { padding: themeSpacing[spacing.padding] }),
		...(spacing.paddingVertical && { paddingVertical: themeSpacing[spacing.paddingVertical] }),
		...(spacing.paddingHorizontal && { paddingHorizontal: themeSpacing[spacing.paddingHorizontal] }),
		...(spacing.paddingTop && { paddingTop: themeSpacing[spacing.paddingTop] }),
		...(spacing.paddingBottom && { paddingBottom: themeSpacing[spacing.paddingBottom] }),
		...(spacing.paddingLeft && { paddingLeft: themeSpacing[spacing.paddingLeft] }),
		...(spacing.paddingRight && { paddingRight: themeSpacing[spacing.paddingRight] }),
		...(spacing.margin && { margin: themeSpacing[spacing.margin] }),
		...(spacing.marginVertical && { marginVertical: themeSpacing[spacing.marginVertical] }),
		...(spacing.marginHorizontal && { marginHorizontal: themeSpacing[spacing.marginHorizontal] }),
		...(spacing.marginTop && { marginTop: themeSpacing[spacing.marginTop] }),
		...(spacing.marginBottom && { marginBottom: themeSpacing[spacing.marginBottom] }),
		...(spacing.marginLeft && { marginLeft: themeSpacing[spacing.marginLeft] }),
		...(spacing.marginRight && { marginRight: themeSpacing[spacing.marginRight] }),
	}), [spacing, themeSpacing]);
};