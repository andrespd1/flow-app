import { useRef, useState, useEffect } from 'react';
import {
	View,
	StyleSheet,
	Animated,
	PanResponder,
	LayoutChangeEvent,
	useWindowDimensions,
	ViewStyle,
} from 'react-native';
import { Text } from './base/Text';
import { Icon } from './base/Icon';
import { LoadingDots } from './base';
import { useTheme } from '@src/theme';

interface SlideToConfirmProps {
	onConfirm: () => void;
	text: string;
	disabled?: boolean;
	loading?: boolean;
	style?: ViewStyle;
}

const HORIZONTAL_PADDING = 32;
const SLIDER_HEIGHT = 52;
const THUMB_SIZE = 44;
const THUMB_MARGIN = 4;
const BORDER_RADIUS = 26;

const SlideToConfirm = ({ onConfirm, text, disabled = false, loading = false, style }: SlideToConfirmProps) => {
	const { theme } = useTheme();
	const { width: screenWidth } = useWindowDimensions();
	const translateX = useRef(new Animated.Value(0)).current;
	const hasConfirmed = useRef(false);
	const [containerWidth, setContainerWidth] = useState(screenWidth - HORIZONTAL_PADDING * 2);
	const slideThreshold = containerWidth - THUMB_SIZE;

	const handleLayout = (event: LayoutChangeEvent) => {
		const { width: layoutWidth } = event.nativeEvent.layout;
		setContainerWidth(layoutWidth);
	};

	useEffect(() => {
		if (loading) {
			Animated.spring(translateX, {
				toValue: slideThreshold - THUMB_MARGIN * 2,
				useNativeDriver: false,
				tension: 80,
				friction: 10,
			}).start();
		}
	}, [loading, slideThreshold, translateX]);

	const isInteractionDisabled = disabled || loading;

	const panResponder = useRef(
		PanResponder.create({
			onStartShouldSetPanResponder: () => !isInteractionDisabled,
			onMoveShouldSetPanResponder: () => !isInteractionDisabled,
			onPanResponderGrant: () => {
				hasConfirmed.current = false;
			},
			onPanResponderMove: (_, gestureState) => {
				if (isInteractionDisabled) return;

				const newX = Math.max(0, Math.min(gestureState.dx, slideThreshold));
				translateX.setValue(newX);
			},
			onPanResponderRelease: (_, gestureState) => {
				if (isInteractionDisabled) return;

				const draggedDistance = gestureState.dx;

				if (draggedDistance >= slideThreshold * 0.9) {
					// Slide completed - confirm action
					Animated.spring(translateX, {
						toValue: slideThreshold,
						useNativeDriver: false,
						tension: 80,
						friction: 10,
					}).start(() => {
						if (!hasConfirmed.current) {
							hasConfirmed.current = true;
							onConfirm();
						}
					});
				} else {
					// Slide not completed - reset
					Animated.spring(translateX, {
						toValue: 0,
						useNativeDriver: false,
						tension: 80,
						friction: 10,
					}).start();
				}
			},
		}),
	).current;

	const progressWidth = Animated.add(translateX, THUMB_SIZE);

	return (
		<View
			style={[
				styles.container,
				{
					backgroundColor: theme.colors.error,
					opacity: disabled && !loading ? 0.5 : 1,
				},
				style,
			]}
			onLayout={handleLayout}
		>
			{/* Progress fill that expands as thumb moves */}
			<View style={styles.progressFillContainer}>
				<Animated.View
					style={[
						styles.progressFill,
						{
							backgroundColor: theme.colors.errorDarker,
							width: progressWidth,
						},
					]}
				/>
			</View>

			{/* Background text */}
			<View style={styles.textContainer}>
				{loading ? (
					<LoadingDots size={8} color={theme.colors.errorText} />
				) : (
					<Text size="xl" weight="semibold" style={{ color: theme.colors.errorText }}>
						{text}
					</Text>
				)}
			</View>

			{/* Slider thumb */}
			{!loading && (
				<Animated.View
					style={[
						styles.thumb,
						{
							backgroundColor: theme.colors.errorDarker,
							transform: [{ translateX }],
						},
					]}
					{...panResponder.panHandlers}
				>
					<Icon name="arrow-forward" library="ionicons" size={28} color={theme.colors.errorText} />
				</Animated.View>
			)}
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		height: SLIDER_HEIGHT,
		borderRadius: BORDER_RADIUS,
		justifyContent: 'center',
		alignItems: 'center',
		position: 'relative',
		overflow: 'hidden',
	},
	progressFillContainer: {
		position: 'absolute',
		left: THUMB_MARGIN,
		top: THUMB_MARGIN,
		height: THUMB_SIZE,
		width: '100%',
		overflow: 'hidden',
	},
	progressFill: {
		height: THUMB_SIZE,
		borderRadius: THUMB_SIZE / 2,
	},
	textContainer: {
		position: 'absolute',
		width: '100%',
		alignItems: 'center',
		justifyContent: 'center',
	},
	thumb: {
		position: 'absolute',
		left: THUMB_MARGIN,
		width: THUMB_SIZE,
		height: THUMB_SIZE,
		borderRadius: THUMB_SIZE / 2,
		justifyContent: 'center',
		alignItems: 'center',
		elevation: 4,
		shadowColor: '#000',
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.2,
		shadowRadius: 4,
	},
});

export default SlideToConfirm;
