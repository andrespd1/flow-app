import { Stack, SkeletonItem } from '@src/components/base';

const SkeletonProfileHeader = () => {
	return (
		<Stack
			spacing={{ paddingHorizontal: 'xl', paddingTop: '2xl' }}
			direction="horizontal"
			align="center"
			gap="lg"
		>
			{/* Profile Picture Skeleton */}
			<SkeletonItem height={80} width={80} borderRadius={40} />

			{/* User Info Skeleton */}
			<Stack gap="xs" style={{ flex: 1 }}>
				{/* User Name Skeleton */}
				<SkeletonItem height={32} width={180} borderRadius={8} />

				{/* Next Event Info Skeleton */}
				<SkeletonItem height={20} width={220} borderRadius={6} />
			</Stack>
		</Stack>
	);
};

export default SkeletonProfileHeader;
