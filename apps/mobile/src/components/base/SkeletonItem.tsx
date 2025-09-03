import React, { useEffect, useRef } from 'react';
import { Animated, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, type Spacing } from '@src/theme';

interface SkeletonItemProps {
	readonly height: number;
	readonly width: number;
	readonly borderRadius?: number;
	readonly margin?: Spacing;
}

export const SkeletonItem = ({ height, width, borderRadius, margin }: SkeletonItemProps) => {
	const { theme } = useTheme();
	const shimmerAnimation = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		const startShimmer = () => {
			Animated.loop(
				Animated.timing(shimmerAnimation, {
					toValue: 1,
					duration: 1500,
					useNativeDriver: false,
				}),
				{ iterations: -1 },
			).start();
		};

		startShimmer();
	}, [shimmerAnimation]);

	const translateX = shimmerAnimation.interpolate({
		inputRange: [0, 1],
		outputRange: [-width, width],
	});

	const containerStyle: ViewStyle = {
		height,
		width,
		borderRadius: borderRadius ?? 8,
		backgroundColor: theme.colors.backgroundSkeleton,
		overflow: 'hidden',
		...(margin && { margin: theme.spacing[margin] }),
	};

	return (
		<Animated.View style={containerStyle}>
			<Animated.View
				style={{
					width: '100%',
					height: '100%',
					transform: [{ translateX }],
				}}
			>
				<LinearGradient
					colors={['transparent', 'rgba(255, 255, 255, 0.2)', 'transparent']}
					start={{ x: 0, y: 0.5 }}
					end={{ x: 1, y: 0.7 }}
					style={{
						width: '100%',
						height: '100%',
					}}
				/>
			</Animated.View>
		</Animated.View>
	);
};
