import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
	Modal,
	View,
	Pressable,
	Animated,
	Dimensions,
	StyleSheet,
	PanResponder,
	ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@src/theme';
import { Text } from './base/Text';
import { Icon } from './base';
import { IconLibrary } from './base/Icon';

interface BottomSheetProps {
	title?: string;
	visible: boolean;
	onClose: () => void;
	children: React.ReactNode;
	minHeight?: number; // Percentage of screen height (0-1)
	maxHeight?: number; // Percentage of screen height (0-1)
	icon?: { name: string; library?: IconLibrary };
}

// Constants
const ANIMATION_DURATION = 300;
const BACKDROP_OPACITY = 0.6;
const DRAG_THRESHOLD = 15;
const GESTURE_SENSITIVITY = 5;
const SPRING_CONFIG = { tension: 100, friction: 8 };

const BottomSheet = ({
	title,
	visible,
	onClose,
	children,
	minHeight = 0.4, // 40%
	maxHeight = 0.8, // 80%
	icon,
}: BottomSheetProps) => {
	const { theme } = useTheme();
	const insets = useSafeAreaInsets();

	// Memoized values
	const { screenHeight, minHeightPx, maxHeightPx } = useMemo(() => {
		const height = Dimensions.get('window').height;
		return {
			screenHeight: height,
			minHeightPx: height * minHeight,
			maxHeightPx: height * maxHeight,
		};
	}, [minHeight, maxHeight]);

	// Animation values
	const animationValues = useMemo(
		() => ({
			translateY: new Animated.Value(screenHeight),
			backdropOpacity: new Animated.Value(0),
			animatedHeight: new Animated.Value(minHeightPx),
		}),
		[screenHeight, minHeightPx],
	);

	const heightValue = useRef(minHeightPx);

	// State management
	const [isAnimating, setIsAnimating] = useState(false);
	const [internalVisible, setInternalVisible] = useState(visible);

	// Animation handlers
	const handleClose = useCallback(() => {
		if (isAnimating) return; // Prevent multiple close calls

		setIsAnimating(true);

		// Close animation
		Animated.parallel([
			Animated.timing(animationValues.translateY, {
				toValue: screenHeight,
				duration: ANIMATION_DURATION,
				useNativeDriver: true,
			}),
			Animated.timing(animationValues.backdropOpacity, {
				toValue: 0,
				duration: ANIMATION_DURATION,
				useNativeDriver: true,
			}),
		]).start(() => {
			setIsAnimating(false);
			setInternalVisible(false);
			heightValue.current = minHeightPx;
			onClose();
		});
	}, [isAnimating, screenHeight, animationValues, minHeightPx, onClose]);

	const expandToMax = useCallback(() => {
		heightValue.current = maxHeightPx;
		Animated.spring(animationValues.animatedHeight, {
			toValue: maxHeightPx,
			useNativeDriver: false,
			...SPRING_CONFIG,
		}).start();
	}, [maxHeightPx, animationValues.animatedHeight]);

	const handleGestureMove = useCallback(
		(gestureState: any) => {
			animationValues.animatedHeight.setValue(heightValue.current - gestureState.dy);
		},
		[animationValues.animatedHeight],
	);

	const handleGestureEnd = useCallback(
		(gestureState: any) => {
			if (gestureState.dy < -DRAG_THRESHOLD) {
				expandToMax();
			} else if (gestureState.dy > DRAG_THRESHOLD) {
				handleClose();
			}
		},
		[expandToMax, handleClose],
	);

	// Pan responder for drag gestures
	const panResponder = useMemo(
		() =>
			PanResponder.create({
				onStartShouldSetPanResponder: () => true,
				onMoveShouldSetPanResponder: (_, gestureState) => {
					return Math.abs(gestureState.dy) > GESTURE_SENSITIVITY;
				},
				onPanResponderMove: (_, gestureState) => {
					handleGestureMove(gestureState);
				},
				onPanResponderRelease: (_, gestureState) => {
					handleGestureEnd(gestureState);
				},
			}),
		[handleGestureMove, handleGestureEnd],
	);

	// Watch for external visible prop changes
	useEffect(() => {
		if (visible && !internalVisible) {
			// External wants to open
			setInternalVisible(true);
		} else if (!visible && internalVisible && !isAnimating) {
			// External wants to close - trigger animation
			handleClose();
		}
	}, [visible, internalVisible, isAnimating, handleClose]);

	// Open animations
	useEffect(() => {
		if (internalVisible && !isAnimating) {
			// Reset height to minimum when opening
			animationValues.animatedHeight.setValue(minHeightPx);

			// Open animation
			Animated.parallel([
				Animated.timing(animationValues.translateY, {
					toValue: 0,
					duration: ANIMATION_DURATION,
					useNativeDriver: true,
				}),
				Animated.timing(animationValues.backdropOpacity, {
					toValue: BACKDROP_OPACITY,
					duration: ANIMATION_DURATION,
					useNativeDriver: true,
				}),
			]).start();
		}
	}, [internalVisible, minHeightPx, isAnimating, animationValues]);

	// Memoized styles for performance
	const styles = useMemo(
		() =>
			StyleSheet.create({
				modal: {
					flex: 1,
				},
				backdrop: {
					flex: 1,
					backgroundColor: 'black',
				},
				slideContainer: {
					position: 'absolute',
					bottom: 0,
					left: 0,
					right: 0,
				},
				heightContainer: {
					backgroundColor: theme.colors.surface,
					borderTopLeftRadius: 30,
					borderTopRightRadius: 30,
				},
				dragHandleContainer: {
					paddingVertical: 12,
					paddingHorizontal: 20,
					alignItems: 'center',
				},
				dragHandle: {
					width: 32,
					height: 4,
					backgroundColor: theme.colors.dragHandle,
					borderRadius: 2,
				},
				content: {
					flex: 1,
				},
				titleText: {
					paddingHorizontal: 16,
					marginBottom: 12,
				},
				scrollContentContainer: {
					paddingHorizontal: 16,
					paddingBottom: Math.max(insets.bottom, 20),
				},
				fullBackdrop: {
					flex: 1,
				},
				headerContainer: {
					paddingTop: 12,
					paddingHorizontal: 16,
					width: '100%',
					justifyContent: 'space-between',
					marginBottom: 12,
				},
			}),
		[theme.colors, insets.bottom],
	);

	return (
		<Modal
			visible={internalVisible}
			transparent
			animationType="none"
			statusBarTranslucent
			onRequestClose={handleClose}
		>
			<View style={styles.modal}>
				{/* Backdrop */}
				<Animated.View style={[styles.backdrop, { opacity: animationValues.backdropOpacity }]}>
					<Pressable style={styles.fullBackdrop} onPress={handleClose} />
				</Animated.View>

				{/* Slide Container - handles vertical position with native driver */}
				<Animated.View
					style={[
						styles.slideContainer,
						{
							transform: [{ translateY: animationValues.translateY }],
						},
					]}
				>
					{/* Height Container - handles height changes with JS driver */}
					<Animated.View
						style={[
							styles.heightContainer,
							{
								height: animationValues.animatedHeight,
							},
						]}
					>
						{/* Drag Handle with proper touch area */}
						<View style={styles.dragHandleContainer} {...panResponder.panHandlers}>
							<View style={styles.dragHandle} />
						</View>

						<View style={styles.headerContainer}>
							{icon?.name && (
								<Icon
									name={icon.name}
									library={icon?.library}
									circle={{ size: 40, color: theme.colors.primarySelected }}
									size={'lg'}
								/>
							)}
						</View>

						{Boolean(title) && (
							<Text weight="semibold" size="xl2" style={styles.titleText}>
								{title}
							</Text>
						)}

						<ScrollView
							style={styles.content}
							contentContainerStyle={styles.scrollContentContainer}
							showsVerticalScrollIndicator={false}
						>
							{children}
						</ScrollView>
					</Animated.View>
				</Animated.View>
			</View>
		</Modal>
	);
};

export default BottomSheet;
