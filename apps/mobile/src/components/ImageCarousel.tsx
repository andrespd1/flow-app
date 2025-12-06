import { FlatList, Pressable, View, Dimensions, StyleSheet } from 'react-native';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { Image } from 'expo-image';
import SegmentedControl, { SegmentedControlItem } from './SegmentedControl';
import { useTheme } from '@src/theme';
import { Icon, PaginationDots } from './base';

// Types and Interfaces
export interface ImageItem {
	front: string;
	rear: string;
}

interface ImageCarouselProps {
	images: ImageItem[];
	onGridClick?: () => void;
	onPictureClick?: () => void;
	showPagination?: boolean;
}

// Constants
const POV_OPTIONS: SegmentedControlItem[] = [
	{ icon: { name: 'face', library: 'material' }, label: 'Front', value: 'front' },
	{ icon: { name: 'camera-outline' }, label: 'Rear', value: 'rear' },
];

const IMAGE_ASPECT_RATIO = 3 / 4; // width / height
const VIEW_CONFIG = { viewAreaCoveragePercentThreshold: 100 };
const SCREEN_WIDTH = Dimensions.get('window').width;

const ImageCarousel = ({
	images,
	onGridClick,
	onPictureClick,
	showPagination = true,
}: ImageCarouselProps) => {
	// Hooks must be called before any early returns
	const { theme } = useTheme();
	const [pov, setPov] = useState('front');
	const [selectedIndex, setSelectedIndex] = useState(0);

	// Computed values
	const imageHeight = useMemo(() => SCREEN_WIDTH / IMAGE_ASPECT_RATIO, []);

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
			{showPagination && (
				<PaginationDots totalItems={images.length} selectedIndex={selectedIndex} variant="listing" />
			)}
		</View>
	);
};
export default ImageCarousel;
