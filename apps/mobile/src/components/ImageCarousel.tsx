import { FlatList, Pressable, View, Dimensions, StyleSheet } from 'react-native';
import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import SegmentedControl, { SegmentedControlItem } from './SegmentedControl';
import { useTheme } from '@src/theme';
import { Icon, PaginationDots, Stack, Text } from './base';
import UserAvatar from './UserAvatar';
import { useIntl, defineMessages } from 'react-intl';
import { formatSmartDateTime } from '@src/utils/dateUtils';

const ImageCarouselMessages = defineMessages({
	seeAllMissions: {
		id: 'imageCarousel.seeAllMissions',
		defaultMessage: 'See all missions',
	},
});

// Types and Interfaces
export interface ImageItem {
	front: string;
	rear: string;
	prompt?: { profilePictureUrl: string | null; takenBy: string; takenAt: string; description: string };
}

export interface ImageCarouselProps {
	images: ImageItem[];
	initialIndex?: number;
	initialPov?: 'front' | 'rear';
	onGridClick?: () => void;
	onPictureClick?: () => void;
	onPromptPress?: () => void;
	showPagination?: boolean;
	onIndexChange?: (index: number) => void;
	onPovChange?: (pov: 'front' | 'rear') => void;
}

// Constants
const POV_OPTIONS: SegmentedControlItem[] = [
	{ icon: { name: 'face', library: 'material' }, label: 'Front', value: 'front' },
	{ icon: { name: 'camera-outline' }, label: 'Rear', value: 'rear' },
];

const IMAGE_ASPECT_RATIO = 3 / 4; // width / height
const VIEW_CONFIG = { viewAreaCoveragePercentThreshold: 100 };
const SCREEN_WIDTH = Dimensions.get('window').width;
const PROMPT_CARD_WIDTH = 300;

const ImageCarousel = ({
	images,
	initialIndex = 0,
	initialPov = 'front',
	onGridClick,
	onPictureClick,
	onPromptPress,
	showPagination = true,
	onIndexChange,
	onPovChange,
}: ImageCarouselProps) => {
	const { theme } = useTheme();
	const intl = useIntl();
	const [pov, setPov] = useState(initialPov);
	const [selectedIndex, setSelectedIndex] = useState(initialIndex);
	const flatListRef = useRef<FlatList>(null);

	// Computed values
	const imageHeight = useMemo(() => SCREEN_WIDTH / IMAGE_ASPECT_RATIO, []);
	const currentPrompt = useMemo(() => images[selectedIndex]?.prompt, [images, selectedIndex]);

	useEffect(() => {
		if (initialIndex >= 0 && flatListRef.current) {
			const LAYOUT_DELAY_MS = 100;
			setTimeout(() => {
				flatListRef.current?.scrollToIndex({ index: initialIndex, animated: false });
			}, LAYOUT_DELAY_MS);
		}
	}, [initialIndex]);

	useEffect(() => {
		if (initialPov) {
			setPov(initialPov);
		}
	}, [initialPov]);

	// Handler for viewable items changed
	const handleViewableItemsChanged = useCallback(
		({ viewableItems }: any) => {
			if (viewableItems.length > 0) {
				const newIndex = viewableItems[0].index ?? 0;
				setSelectedIndex(newIndex);
				onIndexChange?.(newIndex);
			}
		},
		[onIndexChange],
	);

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
					justifyContent: 'center',
					alignItems: 'center',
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
					bottom: currentPrompt ? 40 : 16,
					gap: 8,
				},
				paginationContainer: {
					position: 'absolute',
					bottom: 24,
					gap: 8,
				},
				gridButtonContainer: {
					position: 'absolute',
					right: 16,
					bottom: 16,
				},
				promptCard: {
					justifyContent: 'center',
					alignItems: 'center',
					paddingHorizontal: 16,
					paddingVertical: 12,
					gap: 8,
					borderRadius: 16,
					width: PROMPT_CARD_WIDTH,
					position: 'absolute',
					top: imageHeight - 16,
				},
				promptCardPressed: {
					backgroundColor: 'rgba(30,30,30,0.9)',
				},
				promptCardUnpressed: {
					backgroundColor: 'rgba(10,10,10,0.8)',
				},
			}),
		[imageHeight, currentPrompt],
	);

	return (
		<View style={styles.container}>
			<View style={styles.imageContainer}>
				<FlatList
					ref={flatListRef}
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
					<SegmentedControl
						items={POV_OPTIONS}
						selectedValue={pov}
						setSelectedValue={(value) => {
							const newPov = value as 'front' | 'rear';
							setPov(newPov);
							onPovChange?.(newPov);
						}}
					/>
				</View>
				{onGridClick && (
					<Pressable style={styles.gridButtonContainer} onPress={onGridClick}>
						<Icon
							name="dots-grid"
							library="material-community"
							size="2xl"
							circle={{ size: 50, color: theme.colors.imageCarousel.gridIconBackground }}
							color={theme.colors.imageCarousel.gridIcon}
						/>
					</Pressable>
				)}
				{showPagination && (
					<View style={currentPrompt ? styles.paginationContainer : { marginTop: 8 }}>
						<PaginationDots totalItems={images.length} selectedIndex={selectedIndex} variant="listing" />
					</View>
				)}
			</View>
			{currentPrompt && (
				<Pressable
					onPress={onPromptPress}
					onPressIn={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
					style={({ pressed }) => [
						styles.promptCard,
						pressed ? styles.promptCardPressed : styles.promptCardUnpressed,
						{ transform: [{ scale: pressed ? 1.05 : 1 }] },
					]}
				>
					<Stack direction="horizontal" align="center" gap="xxs">
						<Icon name="route" library="material" size={'xs'} color={theme.colors.imageCarousel.promptInfo} />
						<Text size="xs" style={{ color: theme.colors.imageCarousel.promptInfo }}>
							{intl.formatMessage(ImageCarouselMessages.seeAllMissions)}
						</Text>
					</Stack>
					<Stack direction="horizontal" align="center">
						<UserAvatar profilePictureUrl={currentPrompt.profilePictureUrl ?? ''} size={20} />
						<Text
							size="base"
							style={{ color: theme.colors.imageCarousel.promptUserData }}
						>{`${currentPrompt.takenBy} • ${formatSmartDateTime(currentPrompt.takenAt, intl)}`}</Text>
					</Stack>
					<Text align="center">{currentPrompt.description}</Text>
				</Pressable>
			)}
		</View>
	);
};
export default ImageCarousel;
