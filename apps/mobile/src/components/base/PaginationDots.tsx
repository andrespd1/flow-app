import { View, Animated, StyleSheet } from 'react-native';
import { useCallback, useRef, useMemo, useEffect } from 'react';
import { useTheme } from '@src/theme';

// Types and Interfaces
export type DotSize = 'large' | 'normal' | 'small' | 'smallest';
export type DotState = 'completed' | 'current' | 'upcoming';

export interface PaginationDotsProps {
	totalItems: number;
	selectedIndex: number;
	seenIndices?: number[]; // Only used in 'pagination' variant
	variant: 'listing' | 'pagination';
	maxVisibleDots?: number; // Only used in 'listing' variant, default: 5
	onDotPress?: (index: number) => void;
	showAnimation?: boolean; // default: true
}

// Constants
const MAX_VISIBLE_DOTS = 5;
const DOT_ANIMATION_DURATION = 150;

const DOT_SIZES = {
	large: { width: 16, height: 6 },
	normal: { width: 6, height: 6 },
	small: { width: 4, height: 4 },
	smallest: { width: 3, height: 3 },
} as const;

export const PaginationDots = ({
	totalItems,
	selectedIndex,
	seenIndices = [],
	variant,
	maxVisibleDots = MAX_VISIBLE_DOTS,
	onDotPress,
	showAnimation = true,
}: PaginationDotsProps) => {
	const { theme } = useTheme();
	const animatedDotWidths = useRef<Map<number, Animated.Value>>(new Map()).current;

	// Determine dot state (only relevant for pagination variant)
	const getDotState = useCallback(
		(index: number): DotState => {
			if (index === selectedIndex) return 'current';
			if (seenIndices.includes(index)) return 'completed';
			return 'upcoming';
		},
		[selectedIndex, seenIndices],
	);

	// Helper function to determine dot size for listing variant
	const getDotSizeForPosition = useCallback(
		(index: number, isSelected: boolean, totalImages: number): DotSize => {
			if (isSelected) return 'large';

			if (selectedIndex <= 2) {
				// Beginning: show first maxVisibleDots dots
				if (index <= 2) return 'normal';
				if (index === 3) return 'small';
				return 'smallest';
			} else if (selectedIndex >= totalImages - 3) {
				// End: show last maxVisibleDots dots
				if (index >= totalImages - 3) return 'normal';
				if (index === totalImages - 4) return 'small';
				return 'smallest';
			} else {
				// Middle: show maxVisibleDots dots centered around current
				const distance = Math.abs(index - selectedIndex);
				if (distance === 1) return 'normal';
				return 'small';
			}
		},
		[selectedIndex, maxVisibleDots],
	);

	// Get or create animated value for a dot
	const getAnimatedWidth = useCallback(
		(index: number, size: DotSize) => {
			if (!animatedDotWidths.has(index)) {
				const targetWidth = DOT_SIZES[size].width;
				animatedDotWidths.set(index, new Animated.Value(targetWidth));
			}
			return animatedDotWidths.get(index)!;
		},
		[animatedDotWidths],
	);

	// Animate dot width changes
	const animateDotWidth = useCallback(
		(index: number, targetSize: DotSize) => {
			const animatedValue = getAnimatedWidth(index, targetSize);
			const targetWidth = DOT_SIZES[targetSize].width;

			if (showAnimation) {
				Animated.timing(animatedValue, {
					toValue: targetWidth,
					duration: DOT_ANIMATION_DURATION,
					useNativeDriver: false,
				}).start();
			} else {
				animatedValue.setValue(targetWidth);
			}
		},
		[getAnimatedWidth, showAnimation],
	);

	// Memoized styles
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					flexDirection: 'row',
					gap: 4,
					alignItems: 'center',
					justifyContent: 'center',
				},
			}),
		[],
	);

	// Memoized dot indicators calculation for listing variant
	const listingDotIndicators = useMemo(() => {
		if (variant !== 'listing') return [];

		// If maxVisibleDots or fewer items, show all dots normally
		if (totalItems <= maxVisibleDots) {
			return Array.from({ length: totalItems }, (_, index) => ({
				index,
				size: selectedIndex === index ? 'large' : ('normal' as DotSize),
			}));
		}

		// For more than maxVisibleDots items, show maxVisibleDots dots centered around selected
		const visibleDots: { index: number; size: DotSize }[] = [];

		if (selectedIndex <= 2) {
			// Beginning: show first maxVisibleDots dots
			for (let i = 0; i < maxVisibleDots; i++) {
				visibleDots.push({
					index: i,
					size: getDotSizeForPosition(i, i === selectedIndex, totalItems),
				});
			}
		} else if (selectedIndex >= totalItems - 3) {
			// End: show last maxVisibleDots dots
			for (let i = totalItems - maxVisibleDots; i < totalItems; i++) {
				visibleDots.push({
					index: i,
					size: getDotSizeForPosition(i, i === selectedIndex, totalItems),
				});
			}
		} else {
			// Middle: show maxVisibleDots dots centered around current (selected always in middle)
			for (let i = selectedIndex - 2; i <= selectedIndex + 2; i++) {
				visibleDots.push({
					index: i,
					size: getDotSizeForPosition(i, i === selectedIndex, totalItems),
				});
			}
		}

		return visibleDots;
	}, [variant, totalItems, selectedIndex, maxVisibleDots, getDotSizeForPosition]);

	// Animate all visible dots when indicators change
	useEffect(() => {
		if (variant === 'listing') {
			listingDotIndicators.forEach((dot) => {
				animateDotWidth(dot.index, dot.size);
			});
		}
	}, [listingDotIndicators, animateDotWidth, variant]);

	// Render listing variant dots (current ImageCarousel behavior)
	const renderListingDots = () => {
		return listingDotIndicators.map((dot) => {
			const dotSize = DOT_SIZES[dot.size];
			const animatedWidth = getAnimatedWidth(dot.index, dot.size);

			return (
				<Animated.View
					key={dot.index}
					style={{
						width: animatedWidth,
						height: dotSize.height,
						backgroundColor:
							dot.size === 'large'
								? theme.colors.imageCarousel.indicatorBackgroundActive
								: theme.colors.imageCarousel.indicatorBackground,
						borderRadius: dotSize.height / 2,
						transform: [{ scale: dot.size === 'large' ? 1.1 : 1 }],
					}}
				/>
			);
		});
	};

	// Render pagination variant dots
	const renderPaginationDots = () => {
		return Array.from({ length: totalItems }, (_, index) => {
			const dotState = getDotState(index);
			const isSelected = index === selectedIndex;
			const dotSize = DOT_SIZES[isSelected ? 'large' : 'normal'];
			const animatedWidth = getAnimatedWidth(index, isSelected ? 'large' : 'normal');

			// Get styles based on dot state
			const getDotStyles = () => {
				switch (dotState) {
					case 'completed':
						return {
							backgroundColor: theme.colors.primary,
							borderWidth: 0,
							borderColor: 'transparent',
						};
					case 'current':
						return {
							backgroundColor: 'transparent',
							borderWidth: 2,
							borderColor: theme.colors.primary,
						};
					case 'upcoming':
						return {
							backgroundColor: theme.colors.imageCarousel.indicatorBackground,
							borderWidth: 0,
							borderColor: 'transparent',
						};
				}
			};

			const dotStyles = getDotStyles();

			return (
				<Animated.View
					key={index}
					style={{
						width: animatedWidth,
						height: dotSize.height,
						borderRadius: dotSize.height / 2,
						...dotStyles,
					}}
				/>
			);
		});
	};

	// Animate pagination dots when selection changes
	useEffect(() => {
		if (variant === 'pagination') {
			for (let i = 0; i < totalItems; i++) {
				const targetSize = i === selectedIndex ? 'large' : 'normal';
				animateDotWidth(i, targetSize);
			}
		}
	}, [variant, totalItems, selectedIndex, animateDotWidth]);

	const renderDots = () => {
		if (variant === 'listing') {
			return renderListingDots();
		} else {
			return renderPaginationDots();
		}
	};

	return <View style={styles.container}>{renderDots()}</View>;
};
