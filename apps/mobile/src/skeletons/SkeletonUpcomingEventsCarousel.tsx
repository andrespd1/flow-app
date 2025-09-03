import { Stack, SkeletonItem } from '@src/components/base';

interface ComponentProps {
	length?: number;
}

const SkeletonUpcomingEventsCarousel = ({ length = 3 }: ComponentProps) => {
	return (
		<Stack spacing={{ paddingVertical: 'lg', paddingLeft: 'xl' }}>
			<SkeletonItem height={20} width={150} borderRadius={6} />
			<Stack direction="horizontal" spacing={{ paddingTop: 'sm', paddingBottom: 'xs' }} gap="sm">
				{Array.from({ length }, (_, index) => (
					<SkeletonItem key={index} height={115} width={180} borderRadius={12} />
				))}
			</Stack>
		</Stack>
	);
};
export default SkeletonUpcomingEventsCarousel;
