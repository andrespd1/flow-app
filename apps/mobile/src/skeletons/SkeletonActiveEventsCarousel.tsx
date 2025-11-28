import { View, Dimensions, StyleSheet } from 'react-native';
import { Stack, SkeletonItem } from '@src/components';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = Math.min(320, SCREEN_WIDTH - 48);

const SkeletonActiveEventsCarousel = () => {
	const styles = StyleSheet.create({
		container: {
			alignItems: 'center',
		},
		card: {
			width: CARD_WIDTH,
			padding: 12,
			borderRadius: 12,
			gap: 6,
			backgroundColor: 'black',
		},
	});

	return (
		<Stack spacing={{ paddingVertical: 'lg' }} style={styles.container}>
			<View style={{ width: '100%', paddingLeft: 16, paddingTop: 12, paddingBottom: 8 }}>
				<SkeletonItem width={140} height={16} borderRadius={20} />
			</View>

			<View style={styles.card}>
				{/* Header skeleton */}
				<Stack direction="horizontal" justify="space-between" align="center">
					<SkeletonItem width={80} height={16} borderRadius={20} />
					<SkeletonItem width={50} height={14} borderRadius={6} />
				</Stack>

				{/* Title skeleton */}
				<SkeletonItem width={CARD_WIDTH - 24} height={18} borderRadius={6} />

				{/* Location skeleton */}
				<Stack direction="horizontal" gap="xxs" align="center" spacing={{ paddingVertical: 'sm' }}>
					<SkeletonItem width={150} height={10} borderRadius={6} />
				</Stack>

				{/* Footer skeleton */}
				<Stack direction="horizontal" justify="space-between" align="center">
					<Stack direction="horizontal" gap="xs">
						<SkeletonItem width={28} height={28} borderRadius={14} />
						<SkeletonItem width={28} height={28} borderRadius={14} />
						<SkeletonItem width={28} height={28} borderRadius={14} />
					</Stack>
					<SkeletonItem width={90} height={24} borderRadius={20} />
				</Stack>
			</View>

			{/* Pagination dots skeleton */}
			<Stack direction="horizontal" gap="xs" align="center">
				<SkeletonItem width={16} height={6} borderRadius={3} />
				<SkeletonItem width={6} height={6} borderRadius={3} />
				<SkeletonItem width={6} height={6} borderRadius={3} />
			</Stack>
		</Stack>
	);
};

export default SkeletonActiveEventsCarousel;
