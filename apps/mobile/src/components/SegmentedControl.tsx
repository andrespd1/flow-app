import { Pressable, View, Animated, StyleSheet } from 'react-native';
import { useEffect, useRef, useMemo, useCallback } from 'react';
import { Icon, IconLibrary, Text } from './base';
import { useTheme } from '@src/theme';

// Types and Interfaces
export interface SegmentedControlItem {
	icon: {
		name: string;
		library?: IconLibrary;
	};
	label: string;
	value: string;
}

interface SegmentedControlProps {
	items?: SegmentedControlItem[];
	selectedValue?: string;
	setSelectedValue?: (value: string) => void;
}

// Constants
const ANIMATION_DURATION = 200;
const ICON_ONLY_WIDTH = 40;
const ICON_TEXT_WIDTH = 80;

const SegmentedControl = ({ items = [], selectedValue, setSelectedValue }: SegmentedControlProps) => {
	const { theme } = useTheme();

	// Hooks must be called before any early returns
	const animatedValues = useRef(
		{} as Record<string, { backgroundColor: Animated.Value; width: Animated.Value }>,
	).current;

	// Initialize animated values for items
	useMemo(() => {
		items.forEach((item) => {
			if (!animatedValues[item.value]) {
				animatedValues[item.value] = {
					backgroundColor: new Animated.Value(selectedValue === item.value ? 1 : 0),
					width: new Animated.Value(selectedValue === item.value ? 1 : 0),
				};
			}
		});
	}, [items, selectedValue, animatedValues]);

	// Animation function
	const animateSegment = useCallback(
		(value: string, isSelected: boolean) => {
			if (!animatedValues[value]) return;

			const animations = [
				Animated.timing(animatedValues[value].backgroundColor, {
					toValue: isSelected ? 1 : 0,
					duration: ANIMATION_DURATION,
					useNativeDriver: false,
				}),
				Animated.timing(animatedValues[value].width, {
					toValue: isSelected ? 1 : 0,
					duration: ANIMATION_DURATION,
					useNativeDriver: false,
				}),
			];

			Animated.parallel(animations).start();
		},
		[animatedValues],
	);

	// Trigger animations when selection changes
	useEffect(() => {
		items.forEach((item) => {
			animateSegment(item.value, selectedValue === item.value);
		});
	}, [selectedValue, items, animateSegment]);

	// Memoized styles
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					flexDirection: 'row',
					borderRadius: 20,
					backgroundColor: theme.colors.segmentedControl.background,
					alignSelf: 'flex-start',
				},
				segmentBase: {
					flexDirection: 'row',
					paddingVertical: 8,
					paddingHorizontal: 12,
					justifyContent: 'center',
					alignItems: 'center',
					borderRadius: 20,
				},
			}),
		[theme],
	);

	// Handler for segment press
	const handleSegmentPress = useCallback(
		(value: string) => {
			setSelectedValue?.(value);
		},
		[setSelectedValue],
	);

	if (items.length === 0) {
		return null;
	}

	return (
		<View style={styles.container}>
			{items.map((item) => {
				const isSelected = selectedValue === item.value;

				// Interpolate colors and width
				const animatedBackgroundColor = animatedValues[item.value]?.backgroundColor.interpolate({
					inputRange: [0, 1],
					outputRange: ['transparent', theme.colors.segmentedControl.backgroundActive],
				});

				const animatedWidth = animatedValues[item.value]?.width.interpolate({
					inputRange: [0, 1],
					outputRange: [ICON_ONLY_WIDTH, ICON_TEXT_WIDTH],
				});

				return (
					<Pressable key={item.value} onPress={() => handleSegmentPress(item.value)}>
						<Animated.View
							style={[
								styles.segmentBase,
								{
									gap: isSelected ? 4 : 0,
									backgroundColor: animatedBackgroundColor,
									minWidth: animatedWidth,
								},
							]}
						>
							<Icon
								name={item.icon.name}
								library={item.icon.library}
								color={
									isSelected ? theme.colors.segmentedControl.iconActive : theme.colors.segmentedControl.icon
								}
							/>
							{isSelected && (
								<Text weight="medium" size="base" style={{ color: theme.colors.segmentedControl.text }}>
									{item.label}
								</Text>
							)}
						</Animated.View>
					</Pressable>
				);
			})}
		</View>
	);
};
export default SegmentedControl;
