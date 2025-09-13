import { FlatList, Pressable, View, Dimensions, Animated, StyleSheet } from 'react-native';
import { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { Image } from 'expo-image';
import SegmentedControl, { SegmentedControlItem } from './SegmentedControl';
import { useTheme } from '@src/theme';
import { Icon } from './base';

// Types and Interfaces
export interface ImageItem {
	front: string;
	rear: string;
}

interface ImageCarouselProps {
	images: ImageItem[];
	onGridClick?: () => void;
	onPictureClick?: () => void;
}

type DotSize = 'large' | 'normal' | 'small' | 'smallest';

// Constants
const POV_OPTIONS: SegmentedControlItem[] = [
	{ icon: { name: 'face', library: 'material' }, label: 'Front', value: 'front' },
	{ icon: { name: 'camera-outline' }, label: 'Rear', value: 'rear' },
];

const IMAGE_ASPECT_RATIO = 3 / 4; // width / height
const DOT_ANIMATION_DURATION = 150;
const MAX_VISIBLE_DOTS = 5;
const VIEW_CONFIG = { viewAreaCoveragePercentThreshold: 100 };
const SCREEN_WIDTH = Dimensions.get('window').width;

const DOT_SIZES = {
	large: { width: 16, height: 6 },
	normal: { width: 6, height: 6 },
	small: { width: 4, height: 4 },
	smallest: { width: 3, height: 3 },
} as const;

const ImageCarousel = ({ images, onGridClick, onPictureClick }: ImageCarouselProps) => {
	// Hooks must be called before any early returns
	const { theme } = useTheme();
	const [pov, setPov] = useState('front');
	const [selectedIndex, setSelectedIndex] = useState(0);
	const animatedDotWidths = useRef<Map<number, Animated.Value>>(new Map()).current;

	// Computed values
	const imageHeight = useMemo(() => SCREEN_WIDTH / IMAGE_ASPECT_RATIO, []);

	// Helper function to determine dot size
	const getDotSizeForPosition = useCallback(
		(index: number, isSelected: boolean, totalImages: number): DotSize => {
			if (isSelected) return 'large';

			if (selectedIndex <= 2) {
				// Beginning: show first MAX_VISIBLE_DOTS dots
				if (index <= 2) return 'normal';
				if (index === 3) return 'small';
				return 'smallest';
			} else if (selectedIndex >= totalImages - 3) {
				// End: show last MAX_VISIBLE_DOTS dots
				if (index >= totalImages - 3) return 'normal';
				if (index === totalImages - 4) return 'small';
				return 'smallest';
			} else {
				// Middle: show MAX_VISIBLE_DOTS dots centered around current
				const distance = Math.abs(index - selectedIndex);
				if (distance === 1) return 'normal';
				return 'small';
			}
		},
		[selectedIndex],
	);

	// Memoized dot indicators calculation
	const dotIndicators = useMemo(() => {
		const totalImages = images.length;

		// If MAX_VISIBLE_DOTS or fewer images, show all dots normally
		if (totalImages <= MAX_VISIBLE_DOTS) {
			return images.map((_, index) => ({
				index,
				size: selectedIndex === index ? 'large' : ('normal' as DotSize),
			}));
		}

		// For more than MAX_VISIBLE_DOTS images, always show MAX_VISIBLE_DOTS dots centered around selected
		const visibleDots: { index: number; size: DotSize }[] = [];

		if (selectedIndex <= 2) {
			// Beginning: show first MAX_VISIBLE_DOTS dots
			for (let i = 0; i < MAX_VISIBLE_DOTS; i++) {
				visibleDots.push({
					index: i,
					size: getDotSizeForPosition(i, i === selectedIndex, totalImages),
				});
			}
		} else if (selectedIndex >= totalImages - 3) {
			// End: show last MAX_VISIBLE_DOTS dots
			for (let i = totalImages - MAX_VISIBLE_DOTS; i < totalImages; i++) {
				visibleDots.push({
					index: i,
					size: getDotSizeForPosition(i, i === selectedIndex, totalImages),
				});
			}
		} else {
			// Middle: show MAX_VISIBLE_DOTS dots centered around current (selected always in middle)
			for (let i = selectedIndex - 2; i <= selectedIndex + 2; i++) {
				visibleDots.push({
					index: i,
					size: getDotSizeForPosition(i, i === selectedIndex, totalImages),
				});
			}
		}

		return visibleDots;
	}, [images.length, selectedIndex, getDotSizeForPosition]);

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

			Animated.timing(animatedValue, {
				toValue: targetWidth,
				duration: DOT_ANIMATION_DURATION,
				useNativeDriver: false,
			}).start();
		},
		[getAnimatedWidth],
	);

	// Handler for viewable items changed
	const handleViewableItemsChanged = useCallback(({ viewableItems }: any) => {
		if (viewableItems.length > 0) {
			setSelectedIndex(viewableItems[0].index ?? 0);
		}
	}, []);

	// Preload all images on mount to eliminate loading delays
	useEffect(() => {
		const preloadImages = async () => {
			const allUrls = images.flatMap((item) => [item.front, item.rear]);
			const uniqueUrls = [...new Set(allUrls)]; // Remove duplicates

			try {
				await Promise.all(uniqueUrls.map((url) => Image.prefetch(url)));
			} catch (error) {
				console.warn('Failed to preload some images:', error);
			}
		};

		preloadImages();
	}, [images]);

	// Animate all visible dots when indicators change
	useEffect(() => {
		dotIndicators.forEach((dot) => {
			animateDotWidth(dot.index, dot.size);
		});
	}, [dotIndicators, animateDotWidth]);

	// Memoized styles
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					gap: 8,
				},
				imageContainer: {
					width: '100%',
					alignItems: 'center',
				},
				image: {
					width: SCREEN_WIDTH,
					height: imageHeight,
				},
				controlsContainer: {
					position: 'absolute',
					bottom: 16,
					gap: 8,
				},
				gridButtonContainer: {
					position: 'absolute',
					right: 16,
					bottom: 16,
				},
				dotsContainer: {
					flexDirection: 'row',
					gap: 4,
					alignItems: 'center',
					justifyContent: 'center',
				},
			}),
		[imageHeight],
	);

	return (
		<View style={styles.container}>
			<View style={styles.imageContainer}>
				<FlatList
					data={images}
					renderItem={({ item }) => (
						<Pressable onPress={onPictureClick}>
							<Image
								source={{ uri: pov === 'front' ? item.front : item.rear }}
								style={styles.image}
								contentFit="cover"
							/>
						</Pressable>
					)}
					horizontal
					pagingEnabled
					showsHorizontalScrollIndicator={false}
					bounces={false}
					viewabilityConfig={VIEW_CONFIG}
					onViewableItemsChanged={handleViewableItemsChanged}
				/>
				<View style={styles.controlsContainer}>
					<SegmentedControl items={POV_OPTIONS} selectedValue={pov} setSelectedValue={setPov} />
				</View>
				{onGridClick && (
					<Pressable style={styles.gridButtonContainer} onPress={onGridClick}>
						<Icon
							name="grid"
							library="material-community"
							size="2xl"
							circle={{ size: 50, color: theme.colors.imageCarousel.gridIconBackground }}
							color={theme.colors.imageCarousel.gridIcon}
						/>
					</Pressable>
				)}
			</View>
			<View style={styles.dotsContainer}>
				{dotIndicators.map((dot) => {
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
				})}
			</View>
		</View>
	);
};
export default ImageCarousel;
