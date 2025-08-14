import React, { useEffect } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { useTheme } from '@src/theme';

interface LoadingDotsProps {
	size?: number;
	color?: string;
	animationDelay?: number;
}

const ANIMATION_DURATION = 600;
const DOT_COUNT = 3;

const LoadingDots = ({ size = 8, color, animationDelay = 200 }: LoadingDotsProps) => {
	const { theme } = useTheme();
	const dotColor = color || theme.colors.textOnPrimary;

	// Create animated values for each dot
	const animatedValues = React.useRef(Array.from({ length: DOT_COUNT }, () => new Animated.Value(0))).current;

	useEffect(() => {
		const animations = animatedValues.map((animatedValue, index) =>
			Animated.loop(
				Animated.sequence([
					Animated.delay(index * animationDelay),
					Animated.timing(animatedValue, {
						toValue: 1,
						duration: ANIMATION_DURATION / 2,
						useNativeDriver: true,
					}),
					Animated.timing(animatedValue, {
						toValue: 0,
						duration: ANIMATION_DURATION / 2,
						useNativeDriver: true,
					}),
					Animated.delay((DOT_COUNT - 1 - index) * animationDelay),
				]),
			),
		);

		// Start all animations
		Animated.parallel(animations).start();

		return () => {
			animations.forEach((animation) => animation.stop());
		};
	}, [animatedValues, animationDelay]);

	const styles = StyleSheet.create({
		container: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'center',
		},
		dot: {
			width: size,
			height: size,
			borderRadius: size / 2,
			backgroundColor: dotColor,
			marginHorizontal: size / 4,
		},
	});

	return (
		<View style={styles.container}>
			{animatedValues.map((animatedValue, index) => (
				<Animated.View
					key={index}
					style={[
						styles.dot,
						{
							transform: [
								{
									translateY: animatedValue.interpolate({
										inputRange: [0, 1],
										outputRange: [0, -size],
									}),
								},
							],
						},
					]}
				/>
			))}
		</View>
	);
};

export default LoadingDots;
