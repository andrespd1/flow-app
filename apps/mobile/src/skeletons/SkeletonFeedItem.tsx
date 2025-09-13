import { Dimensions } from 'react-native';
import { Stack, SkeletonItem } from '@src/components/base';

// Constants matching ImageCarousel calculations
const SCREEN_WIDTH = Dimensions.get('window').width;
const IMAGE_ASPECT_RATIO = 3 / 4; // width / height
const IMAGE_HEIGHT = SCREEN_WIDTH / IMAGE_ASPECT_RATIO;

interface SkeletonFeedItemProps {
	length?: number;
}

const SkeletonFeedItem = ({ length = 1 }: SkeletonFeedItemProps) => {
	return (
		<Stack gap={0} spacing={{ marginTop: 'xl' }}>
			{Array.from({ length }, (_, index) => (
				<Stack
					key={index}
					gap={0}
					spacing={{ marginBottom: length > 1 && index < length - 1 ? 'xl' : undefined }}
				>
					{/* Container with rounded corners */}
					<Stack gap={0}>
						{/* Header */}
						<Stack
							direction="horizontal"
							justify="space-between"
							align="center"
							spacing={{ paddingHorizontal: 'lg', paddingVertical: 'sm' }}
						>
							{/* User info section */}
							<Stack direction="horizontal" align="center" gap="sm">
								{/* User avatar */}
								<SkeletonItem height={24} width={24} borderRadius={12} />
								{/* User name */}
								<SkeletonItem height={16} width={80} borderRadius={4} />
							</Stack>

							{/* Event info section */}
							<Stack gap="xs" align="end">
								{/* Event title */}
								<SkeletonItem height={16} width={120} borderRadius={4} />
								{/* Event date */}
								<SkeletonItem height={14} width={100} borderRadius={4} />
							</Stack>
						</Stack>

						{/* Image carousel */}
						<SkeletonItem height={IMAGE_HEIGHT} width={SCREEN_WIDTH} borderRadius={0} />

						{/* Footer */}
						<Stack
							direction="horizontal"
							justify="center"
							align="center"
							spacing={{ paddingHorizontal: 'lg', paddingVertical: 'xl' }}
							gap={0}
						>
							{/* Location section */}
							<Stack
								direction="horizontal"
								align="center"
								gap="xs"
								spacing={{ paddingHorizontal: 'sm' }}
								style={{ maxWidth: 180 }}
							>
								<SkeletonItem height={12} width={12} borderRadius={6} />
								<SkeletonItem height={14} width={100} borderRadius={4} />
							</Stack>

							{/* Photos section */}
							<Stack
								direction="horizontal"
								align="center"
								gap="xs"
								spacing={{ paddingHorizontal: 'sm' }}
								style={{ maxWidth: 180 }}
							>
								<SkeletonItem height={12} width={12} borderRadius={6} />
								<SkeletonItem height={14} width={60} borderRadius={4} />
							</Stack>

							{/* Participants section */}
							<Stack direction="horizontal" align="center" gap="xs" spacing={{ paddingHorizontal: 'sm' }}>
								<SkeletonItem height={12} width={12} borderRadius={6} />
								<SkeletonItem height={14} width={80} borderRadius={4} />
							</Stack>
						</Stack>
					</Stack>
				</Stack>
			))}
		</Stack>
	);
};

export default SkeletonFeedItem;
