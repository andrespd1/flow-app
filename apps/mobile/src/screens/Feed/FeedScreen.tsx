import { Button, Container, Icon, Stack, Text } from '@src/components';
import FeedItem from '@src/components/FeedItem';
import UpcomingEventsCarousel from '@src/components/UpcomingEventsCarousel';
import SkeletonFeedItem from '@src/skeletons/SkeletonFeedItem';
import { useTheme } from '@src/theme';
import { useNotificationState } from '@src/contexts/NotificationStateContext';
import { useState, useCallback, useRef } from 'react';
import { FlatList } from 'react-native';

const mockedEvents = [
	{
		id: 'cuuid',
		title: "Beerpong at Miguel's",
		user: {
			name: 'Ana Gutierrez',
			profilePictureUrl:
				'https://storage.googleapis.com/flow-users-profile-pictures/profiles/cmekq8glu000bv1tg9oyigprv/profile.jpg_1755739958492_thumbnail.jpg',
		},
		locationPlace: {
			displayName: 'Chapinero, Bogotá D.C.',
		},
		pictures: [
			{
				front: 'https://storage.googleapis.com/flow-users-profile-pictures/assets/front.jpeg',
				rear: 'https://storage.googleapis.com/flow-users-profile-pictures/assets/rear.jpg',
			},
			{
				front: 'https://storage.googleapis.com/flow-users-profile-pictures/assets/front.jpeg',
				rear: 'https://storage.googleapis.com/flow-users-profile-pictures/assets/rear.jpg',
			},
			{
				front: 'https://storage.googleapis.com/flow-users-profile-pictures/assets/front.jpeg',
				rear: 'https://storage.googleapis.com/flow-users-profile-pictures/assets/rear.jpg',
			},
			{
				front: 'https://storage.googleapis.com/flow-users-profile-pictures/assets/front.jpeg',
				rear: 'https://storage.googleapis.com/flow-users-profile-pictures/assets/rear.jpg',
			},
		],
		finalizedAtUtc: '2025-05-10 00:00:00',
		participantsCount: 9,
	},
];

const FeedScreen = () => {
	const { theme } = useTheme();
	const { refreshUnreadCount } = useNotificationState();
	const [data, setData] = useState(mockedEvents);
	const [isLoading, setIsLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const carouselRefreshRef = useRef<(() => Promise<void>) | null>(null);

	const handleRefresh = useCallback(async () => {
		setRefreshing(true);
		try {
			if (carouselRefreshRef.current) {
				await carouselRefreshRef.current();
			}
			// Refresh notification count when user pulls to refresh
			await refreshUnreadCount();
		} catch (error) {
			console.error('Error refreshing feed:', error);
		} finally {
			setRefreshing(false);
		}
	}, [refreshUnreadCount]);

	const handleCarouselRefresh = useCallback((refreshFn: () => Promise<void>) => {
		carouselRefreshRef.current = refreshFn;
	}, []);

	// Enhanced empty feed state
	const renderEmptyFeedState = () => (
		<Stack align="center" justify="center" gap="4xl" flex>
			<Stack align="center" justify="center" gap="lg" spacing={{ paddingHorizontal: 'xl' }}>
				<Icon name="people-circle-outline" library="ionicons" size="4xl" color={theme.colors.textSecondary} />
				<Stack align="center" gap="sm">
					<Text size="2xl" weight="semibold" align="center" style={{ color: theme.colors.textOnBackground }}>
						Ready to capture your first story?
					</Text>
					<Text size="lg" align="center" style={{ color: theme.colors.textTertiary }}>
						Create an event and invite friends to start coordinating amazing group photos.
					</Text>
				</Stack>
			</Stack>
			<Button>Create Event</Button>
		</Stack>
	);

	return (
		<Container layout={{ flex: 1 }}>
			<FlatList
				ListHeaderComponent={<UpcomingEventsCarousel onRefresh={handleCarouselRefresh} />}
				ListEmptyComponent={isLoading ? <SkeletonFeedItem /> : renderEmptyFeedState}
				data={data}
				renderItem={(item) => <FeedItem data={item} />}
				showsVerticalScrollIndicator={false}
				contentContainerStyle={{ flex: data?.length ? undefined : 1 }}
				refreshing={refreshing}
				onRefresh={handleRefresh}
			/>
		</Container>
	);
};
export default FeedScreen;
