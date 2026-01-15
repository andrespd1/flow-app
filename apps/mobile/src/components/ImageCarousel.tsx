import { FlatList, Pressable, View, Dimensions, StyleSheet, Animated, PanResponder } from 'react-native';
import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@src/theme';
import { Icon, PaginationDots, Stack, Text } from './base';
import UserAvatar from './UserAvatar';
import { useIntl, defineMessages } from 'react-intl';
import { formatSmartDateTime } from '@src/utils/dateUtils';

const SCOPE = 'flow.components.ImageCarousel';
const ImageCarouselMessages = defineMessages({
	seeAllMissions: {
		id: `${SCOPE}.seeAllMissions`,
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
	onPictureClick?: () => void;
	onPromptPress?: () => void;
	showPagination?: boolean;
	onIndexChange?: (index: number) => void;
	onPovChange?: (pov: 'front' | 'rear') => void;
	onPipDragStart?: () => void;
	onPipDragEnd?: () => void;
}

// Constants
const IMAGE_ASPECT_RATIO = 3 / 4;
const VIEW_CONFIG = { viewAreaCoveragePercentThreshold: 100 };
const SCREEN_WIDTH = Dimensions.get('window').width;
const PROMPT_CARD_WIDTH = 300;

// PiP Constants
const PIP_SCALE = 0.28;
const PIP_WIDTH = SCREEN_WIDTH * PIP_SCALE;
const PIP_HEIGHT = PIP_WIDTH / IMAGE_ASPECT_RATIO;
const PIP_MARGIN = 12;
const PIP_BORDER_RADIUS = 8;
const LONG_PRESS_DURATION_MS = 35;

type Corner = 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';

interface CornerPosition {
	x: number;
	y: number;
}

const ImageCarousel = ({
	images,
	initialIndex = 0,
	initialPov = 'front',
	onPictureClick,
	onPromptPress,
	showPagination = true,
	onIndexChange,
	onPovChange,
	onPipDragStart,
	onPipDragEnd,
}: ImageCarouselProps) => {
	const { theme } = useTheme();
	const intl = useIntl();
	const [pov, setPov] = useState(initialPov);
	const [selectedIndex, setSelectedIndex] = useState(initialIndex);
	const [currentCorner, setCurrentCorner] = useState<Corner>('bottomRight');
	const flatListRef = useRef<FlatList>(null);
	const isSwapping = useRef(false);

	// Computed values
	const imageHeight = useMemo(() => SCREEN_WIDTH / IMAGE_ASPECT_RATIO, []);
	const currentPrompt = useMemo(() => images[selectedIndex]?.prompt, [images, selectedIndex]);

	// Calculate corner positions based on image dimensions
	const cornerPositions = useMemo((): Record<Corner, CornerPosition> => {
		return {
			topLeft: { x: PIP_MARGIN, y: PIP_MARGIN },
			topRight: { x: SCREEN_WIDTH - PIP_WIDTH - PIP_MARGIN * 2, y: PIP_MARGIN },
			bottomLeft: { x: PIP_MARGIN, y: imageHeight - PIP_HEIGHT - PIP_MARGIN * 2 },
			bottomRight: {
				x: SCREEN_WIDTH - PIP_WIDTH - PIP_MARGIN * 2,
				y: imageHeight - PIP_HEIGHT - PIP_MARGIN * 2,
			},
		};
	}, [imageHeight]);

	// Animation values for PiP
	const pipPosition = useRef(new Animated.ValueXY(cornerPositions.bottomRight)).current;
	const pipScale = useRef(new Animated.Value(1)).current;

	// Long-press-to-drag state
	const isDragEnabled = useRef(false);
	const isDragging = useRef(false);
	const longPressTimer = useRef<NodeJS.Timeout | null>(null);
	const gestureStartPos = useRef({ x: 0, y: 0 });
	const hasMoved = useRef(false);

	// Find nearest corner for snapping
	const findNearestCorner = useCallback(
		(x: number, y: number): Corner => {
			let nearestCorner: Corner = 'bottomRight';
			let minDistance = Infinity;

			(Object.entries(cornerPositions) as [Corner, CornerPosition][]).forEach(([corner, pos]) => {
				const distance = Math.sqrt(Math.pow(x - pos.x, 2) + Math.pow(y - pos.y, 2));
				if (distance < minDistance) {
					minDistance = distance;
					nearestCorner = corner;
				}
			});

			return nearestCorner;
		},
		[cornerPositions],
	);

	// Handle POV swap
	const swapPov = useCallback(() => {
		if (isSwapping.current) return;
		isSwapping.current = true;

		Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

		Animated.sequence([
			Animated.timing(pipScale, {
				toValue: 1.15,
				duration: 100,
				useNativeDriver: true,
			}),
			Animated.timing(pipScale, {
				toValue: 1,
				duration: 150,
				useNativeDriver: true,
			}),
		]).start(() => {
			const newPov = pov === 'front' ? 'rear' : 'front';
			setPov(newPov);
			onPovChange?.(newPov);
			isSwapping.current = false;
		});
	}, [pov, onPovChange, pipScale]);

	// Clear long press timer helper
	const clearLongPressTimer = useCallback(() => {
		if (longPressTimer.current) {
			clearTimeout(longPressTimer.current);
			longPressTimer.current = null;
		}
	}, []);

	// PanResponder with long-press-to-drag pattern
	const panResponder = useMemo(
		() =>
			PanResponder.create({
				onStartShouldSetPanResponder: () => !isSwapping.current,
				onMoveShouldSetPanResponder: (_, gestureState) => {
					// Only claim move if drag is enabled (long press completed)
					if (!isDragEnabled.current) return false;
					return Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2;
				},
				onPanResponderGrant: (evt) => {
					// Reset state for new gesture
					hasMoved.current = false;
					isDragEnabled.current = false;
					isDragging.current = false;
					gestureStartPos.current = {
						x: evt.nativeEvent.pageX,
						y: evt.nativeEvent.pageY,
					};

					// Start long press timer
					clearLongPressTimer();
					longPressTimer.current = setTimeout(() => {
						// Long press threshold reached - enable dragging
						isDragEnabled.current = true;
						Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

						// Notify parent to disable scroll
						onPipDragStart?.();

						// Visual feedback: scale up to indicate drag is ready
						Animated.spring(pipScale, {
							toValue: 1.08,
							useNativeDriver: true,
							tension: 300,
							friction: 10,
						}).start();
					}, LONG_PRESS_DURATION_MS);
				},
				onPanResponderMove: (_, gestureState) => {
					const moved = Math.abs(gestureState.dx) > 3 || Math.abs(gestureState.dy) > 3;

					if (moved && !isDragEnabled.current) {
						// User moved before long press - cancel drag, let scroll handle it
						clearLongPressTimer();
						return;
					}

					if (!isDragEnabled.current) return;

					// Mark that we've moved (to distinguish from tap)
					if (moved) {
						hasMoved.current = true;
						if (!isDragging.current) {
							isDragging.current = true;
							pipPosition.extractOffset();
						}
					}

					if (isDragging.current) {
						const currentPos = cornerPositions[currentCorner];
						let newX = currentPos.x + gestureState.dx;
						let newY = currentPos.y + gestureState.dy;

						// Constrain within image bounds
						newX = Math.max(PIP_MARGIN, Math.min(newX, SCREEN_WIDTH - PIP_WIDTH - PIP_MARGIN));
						newY = Math.max(PIP_MARGIN, Math.min(newY, imageHeight - PIP_HEIGHT - PIP_MARGIN));

						pipPosition.setValue({ x: newX - currentPos.x, y: newY - currentPos.y });
					}
				},
				onPanResponderRelease: (_, gestureState) => {
					clearLongPressTimer();

					const wasDragging = isDragging.current && hasMoved.current;

					if (wasDragging) {
						// Was dragging - snap to nearest corner
						pipPosition.flattenOffset();

						const currentPos = cornerPositions[currentCorner];
						const finalX = currentPos.x + gestureState.dx;
						const finalY = currentPos.y + gestureState.dy;

						const nearestCorner = findNearestCorner(finalX, finalY);
						const targetPos = cornerPositions[nearestCorner];

						setCurrentCorner(nearestCorner);

						Animated.parallel([
							Animated.spring(pipPosition, {
								toValue: targetPos,
								useNativeDriver: true,
								tension: 200,
								friction: 15,
							}),
							Animated.spring(pipScale, {
								toValue: 1,
								useNativeDriver: true,
								tension: 300,
								friction: 10,
							}),
						]).start();

						Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
					} else {
						// Was not dragging - this is a tap, swap POV
						Animated.spring(pipScale, {
							toValue: 1,
							useNativeDriver: true,
							tension: 300,
							friction: 10,
						}).start();

						swapPov();
					}

					// Notify parent to re-enable scroll if we were dragging
					if (isDragEnabled.current) {
						onPipDragEnd?.();
					}

					// Reset state
					isDragEnabled.current = false;
					isDragging.current = false;
					hasMoved.current = false;
				},
				onPanResponderTerminate: () => {
					// Notify parent to re-enable scroll if we were dragging
					if (isDragEnabled.current) {
						onPipDragEnd?.();
					}

					// Gesture was interrupted - reset everything
					clearLongPressTimer();
					isDragEnabled.current = false;
					isDragging.current = false;
					hasMoved.current = false;

					Animated.spring(pipScale, {
						toValue: 1,
						useNativeDriver: true,
						tension: 300,
						friction: 10,
					}).start();
				},
				// Only block other responders once drag is enabled
				onPanResponderTerminationRequest: () => !isDragEnabled.current,
				onShouldBlockNativeResponder: () => isDragEnabled.current,
			}),
		[
			cornerPositions,
			currentCorner,
			findNearestCorner,
			imageHeight,
			pipPosition,
			pipScale,
			clearLongPressTimer,
			swapPov,
			onPipDragStart,
			onPipDragEnd,
		],
	);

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

	// Update PiP position when corner changes or on mount
	useEffect(() => {
		pipPosition.setValue(cornerPositions[currentCorner]);
	}, [cornerPositions, currentCorner, pipPosition]);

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
			const uniqueUrls = [...new Set(allUrls)];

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
				pipContainer: {
					position: 'absolute',
					top: 0,
					left: 0,
					width: PIP_WIDTH,
					height: PIP_HEIGHT,
					borderRadius: PIP_BORDER_RADIUS,
					overflow: 'hidden',
					shadowColor: theme.colors.imageCarousel.pipShadow,
					shadowOffset: { width: 0, height: 4 },
					shadowOpacity: 0.4,
					shadowRadius: 8,
					elevation: 8,
				},
				pipImage: {
					width: '100%',
					height: '100%',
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
					marginTop: -16,
				},
				promptCardPressed: {
					backgroundColor: 'rgba(30,30,30,0.9)',
				},
				promptCardUnpressed: {
					backgroundColor: 'rgba(10,10,10,0.8)',
				},
			}),
		[imageHeight, theme.colors.imageCarousel.pipShadow],
	);

	// Get current PiP image URL based on POV and selected index
	const currentImage = images[selectedIndex];
	const pipImageUrl = pov === 'front' ? currentImage.rear : currentImage.front;

	// Render main image only (PiP is rendered outside FlatList)
	const renderMainImage = useCallback(
		({ item }: { item: ImageItem }) => {
			const mainUrl = pov === 'front' ? item.front : item.rear;

			return (
				<Pressable
					onPress={() => {
						console.log('try dragging');
						onPictureClick?.();
					}}
					style={{ width: SCREEN_WIDTH, height: imageHeight }}
				>
					<Image source={{ uri: mainUrl }} style={styles.image} contentFit="cover" />
				</Pressable>
			);
		},
		[pov, imageHeight, onPictureClick, styles.image],
	);

	return (
		<View style={styles.container}>
			<View style={styles.imageContainer}>
				<FlatList
					ref={flatListRef}
					data={images}
					renderItem={renderMainImage}
					horizontal
					pagingEnabled
					showsHorizontalScrollIndicator={false}
					bounces={false}
					viewabilityConfig={VIEW_CONFIG}
					onViewableItemsChanged={handleViewableItemsChanged}
					hitSlop={{ left: -40 }}
				/>
				{/* PiP */}
				<Animated.View
					style={[
						styles.pipContainer,
						{
							transform: [{ translateX: pipPosition.x }, { translateY: pipPosition.y }, { scale: pipScale }],
						},
					]}
					{...panResponder.panHandlers}
				>
					<Image source={{ uri: pipImageUrl ?? '' }} style={styles.pipImage} contentFit="cover" />
				</Animated.View>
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
					<Text align="center" numberOfLines={3}>
						{currentPrompt.description}
					</Text>
				</Pressable>
			)}
		</View>
	);
};
export default ImageCarousel;
