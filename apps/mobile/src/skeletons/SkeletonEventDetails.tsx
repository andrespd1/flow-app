import { SkeletonItem, Stack } from '@src/components';
import { useTheme } from '@src/theme';
import { useEffect } from 'react';
import { Dimensions, View } from 'react-native';

const SCREEN_WIDTH = Dimensions.get('window').width;
const IMAGE_ASPECT_RATIO = 3 / 4; 
const IMAGE_HEIGHT = SCREEN_WIDTH / IMAGE_ASPECT_RATIO;

const SkeletonEventDetails = () => {
	const { theme } = useTheme();
	useEffect(() => {}, []);
	return (
		<Stack align="center" gap="2xl" spacing={{ paddingTop: 'lg', padding: 'xl' }}>
			<Stack
				direction="horizontal"
				justify="center"
				style={{
					backgroundColor: theme.colors.segmentedControl.background,
					borderRadius: 30,
				}}
				align="center"
				gap={0}
			>
				<Stack
					direction="horizontal"
					gap={'sm'}
					align="center"
					spacing={{ paddingHorizontal: 'lg', paddingVertical: 'sm' }}
					style={{ backgroundColor: theme.colors.primary, borderRadius: 20, opacity: 0.3 }}
				>
					<SkeletonItem height={20} width={20} borderRadius={20} />
					<SkeletonItem height={15} width={60} />
				</Stack>
				<SkeletonItem height={20} width={20} borderRadius={20} margin="sm" />
				<SkeletonItem height={20} width={20} borderRadius={20} margin="sm" />
			</Stack>
			<SkeletonItem height={IMAGE_HEIGHT} width={SCREEN_WIDTH} borderRadius={0} />
			<View
				style={{
					position: 'absolute',
					bottom: -30,
					width: 260,
					height: 80,
					backgroundColor: theme.colors.skeletonEventDetails.missionCardBackground,
					borderRadius: 16,
					opacity: 0.8,
				}}
			>
				<Stack align="center" spacing={{ paddingVertical: 'sm', paddingHorizontal: 'lg' }}>
					<Stack direction="horizontal" align="center">
						<SkeletonItem height={20} width={20} borderRadius={10} />
						<SkeletonItem height={12} width={120} borderRadius={10} />
					</Stack>
					<SkeletonItem height={30} width={200} borderRadius={10} />
				</Stack>
			</View>
		</Stack>
	);
};
export default SkeletonEventDetails;
