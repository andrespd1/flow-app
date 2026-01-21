import {
	Button,
	Container,
	Icon,
	Stack,
	Text,
	BottomSheet,
	NotificationPermissionBanner,
} from '@src/components';
import FeedItem from '@src/components/FeedItem';
import UpcomingEventsCarousel from '@src/screens/Feed/components/UpcomingEventsCarousel';
import SkeletonFeedItem from '@src/skeletons/SkeletonFeedItem';
import { useTheme } from '@src/theme';
import { useNotificationState } from '@src/contexts/NotificationStateContext';
import { useNotificationContext } from '@src/contexts/NotificationContext';
import { useState, useCallback, useRef, useEffect } from 'react';
import { FlatList, Linking } from 'react-native';
import { type PastFeedEvent } from '@flow/shared/entities';
import { eventsService } from '@src/services/eventsService';
import { useIntl } from 'react-intl';
import { useNavigation, useRoute, RouteProp, CompositeNavigationProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { FeedStackParamList, MainTabParamList } from '@src/navigation/types';
import { subscribeToEventCreated } from '@src/utils';

type FeedScreenNavigationProp = CompositeNavigationProp<
	StackNavigationProp<FeedStackParamList, 'FeedRoot'>,
	BottomTabNavigationProp<MainTabParamList>
>;
import messages from './feedScreenMessages';
import ActiveEventsCarousel from './components/ActiveEventsCarousel';

const transformPastEventToFeedItem = (event: PastFeedEvent) => ({
	id: event.id,
	title: event.title,
	finalizedAtUtc: event.finalizedAtUtc,
	locationPlace: event.locationPlace,
	participantsCount: event.participantsCount,
	user: {
		name: event.users[0]?.name || 'Unknown',
		profilePictureUrl: event.users[0]?.profilePhotoUrl || '',
	},
	pictures: event.pictures.map((photo) => ({
		front: photo.frontImageUrl || '',
		rear: photo.backImageUrl || '',
	})),
});

const FeedScreen = () => {
	const { theme } = useTheme();
	const { refreshUnreadCount } = useNotificationState();
	const { pushPermissionStatus, requestPushPermission } = useNotificationContext();
	const intl = useIntl();
	const navigation = useNavigation<FeedScreenNavigationProp>();
	const route = useRoute<RouteProp<FeedStackParamList, 'FeedRoot'>>();
	const [events, setEvents] = useState<any[]>([]);
	const [hasActiveEvents, setHasActiveEvents] = useState<boolean>(false);
	const [isLoading, setIsLoading] = useState(true);
	const [loadingMore, setLoadingMore] = useState(false);
	const [refreshing, setRefreshing] = useState(false);
	const [nextCursor, setNextCursor] = useState<string | undefined>();
	const [error, setError] = useState<string | null>(null);
	const [showPermissionModal, setShowPermissionModal] = useState(false);
	const [bannerDismissed, setBannerDismissed] = useState(false);
	const [isScrollEnabled, setIsScrollEnabled] = useState(true);
	const activeEventsRefreshRef = useRef<(() => Promise<void>) | null>(null);
	const upcomingEventsRefreshRef = useRef<(() => Promise<void>) | null>(null);

	const fetchPastEvents = useCallback(async () => {
		try {
			setIsLoading(true);
			setError(null);

			const response = await eventsService.getPastEvents(undefined, 10);

			if (response.success && response.events) {
				const transformedEvents = response.events.map(transformPastEventToFeedItem);
				setEvents(transformedEvents);
				setNextCursor(response.pagination?.nextCursor);
			} else {
				setError(response.error || 'Failed to load events');
			}
		} catch (err) {
			console.error('Error fetching past events:', err);
			setError('An error occurred while loading events');
		} finally {
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchPastEvents();
	}, [fetchPastEvents]);

	// Listen for refresh trigger from Navbar when tapping Feed tab while already on FeedRoot
	useEffect(() => {
		if (route.params?.refresh) {
			handleRefresh();
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [route.params?.refresh]);

	// Check if we should show notification permission prompt
	useEffect(() => {
		if (pushPermissionStatus && !pushPermissionStatus.granted && pushPermissionStatus.canAskAgain) {
			setShowPermissionModal(true);
		}
	}, [pushPermissionStatus]);

	const loadMoreEvents = useCallback(async () => {
		if (loadingMore || !nextCursor) return;

		try {
			setLoadingMore(true);

			const response = await eventsService.getPastEvents(nextCursor, 10);

			if (response.success && response.events) {
				const transformedEvents = response.events.map(transformPastEventToFeedItem);
				setEvents((prevEvents) => [...prevEvents, ...transformedEvents]);
				setNextCursor(response.pagination?.nextCursor);
			}
		} catch (err) {
			console.error('Error loading more events:', err);
		} finally {
			setLoadingMore(false);
		}
	}, [loadingMore, nextCursor]);

	const handleRefresh = useCallback(async () => {
		setRefreshing(true);
		try {
			const response = await eventsService.getPastEvents(undefined, 10);

			if (response.success && response.events) {
				const transformedEvents = response.events.map(transformPastEventToFeedItem);
				setEvents(transformedEvents);
				setNextCursor(response.pagination?.nextCursor);
			}

			// Trigger both carousel refreshes
			if (activeEventsRefreshRef.current) {
				await activeEventsRefreshRef.current();
			}
			if (upcomingEventsRefreshRef.current) {
				await upcomingEventsRefreshRef.current();
			}
			// Refresh notification count when user pulls to refresh
			await refreshUnreadCount();
		} catch (error) {
			console.error('Error refreshing feed:', error);
		} finally {
			setRefreshing(false);
		}
	}, [refreshUnreadCount]);

	const handleActiveEventsRefresh = useCallback((refreshFn: () => Promise<void>) => {
		activeEventsRefreshRef.current = refreshFn;
	}, []);

	const handleActiveEventsDataChange = useCallback((hasData: boolean) => {
		setHasActiveEvents(hasData);
	}, []);

	const handleCarouselRefresh = useCallback((refreshFn: () => Promise<void>) => {
		upcomingEventsRefreshRef.current = refreshFn;
	}, []);

	const handleCreateEvent = useCallback(() => {
		navigation.navigate('CreateTab', { screen: 'CreateRoot' });
	}, [navigation]);

	const handleFeedItemPress = useCallback(
		(eventId: string, imageIndex: number, pov: 'front' | 'rear') => {
			navigation.navigate('EventDetails', {
				eventId,
				initialIndex: imageIndex,
				initialPov: pov,
			});
		},
		[navigation],
	);

	const handleEnableNotifications = useCallback(async () => {
		await requestPushPermission();
		setShowPermissionModal(false);
	}, [requestPushPermission]);

	const handleMaybeLater = useCallback(() => {
		setShowPermissionModal(false);
	}, []);

	const handleOpenSettings = useCallback(() => {
		Linking.openSettings();
	}, []);

	const handleDismissBanner = useCallback(() => {
		setBannerDismissed(true);
	}, []);

	const handlePipDragStart = useCallback(() => {
		setIsScrollEnabled(false);
	}, []);

	const handlePipDragEnd = useCallback(() => {
		setIsScrollEnabled(true);
	}, []);

	useEffect(() => {
		const unsubscribe = subscribeToEventCreated(() => {
			upcomingEventsRefreshRef.current?.();
		});

		return unsubscribe;
	}, [handleRefresh]);

	console.log('final value', refreshing);

	// Determine if we should show the banner (permission denied but can't ask again)
	const shouldShowBanner =
		!bannerDismissed &&
		pushPermissionStatus &&
		!pushPermissionStatus.granted &&
		!pushPermissionStatus.canAskAgain;

	const renderErrorState = () => (
		<Stack align="center" justify="center" gap="xl" flex spacing={{ padding: 'xl' }}>
			<Icon name="alert-circle-outline" library="ionicons" size="4xl" color={theme.colors.error} />
			<Stack align="center" gap="sm">
				<Text size="xl" weight="semibold" align="center" style={{ color: theme.colors.textOnBackground }}>
					{intl.formatMessage(messages.errorStateTitle)}
				</Text>
				<Text size="md" align="center" style={{ color: theme.colors.textSecondary }}>
					{error}
				</Text>
			</Stack>
			<Button onPress={fetchPastEvents}>{intl.formatMessage(messages.errorStateRetry)}</Button>
		</Stack>
	);

	const renderEmptyFeedState = () => (
		<Stack align="center" justify="center" gap="4xl" flex>
			<Stack align="center" justify="center" gap="lg" spacing={{ paddingHorizontal: 'xl' }}>
				<Icon name="people-circle-outline" library="ionicons" size="4xl" color={theme.colors.textSecondary} />
				<Stack align="center" gap="sm">
					<Text size="2xl" weight="semibold" align="center" style={{ color: theme.colors.textOnBackground }}>
						{intl.formatMessage(messages.emptyStateTitle)}
					</Text>
					<Text size="lg" align="center" style={{ color: theme.colors.textTertiary }}>
						{intl.formatMessage(messages.emptyStateSubtitle)}
					</Text>
				</Stack>
			</Stack>
			<Button onPress={handleCreateEvent}>{intl.formatMessage(messages.emptyStateButton)}</Button>
		</Stack>
	);

	const getListEmptyComponent = () => {
		if (error) return renderErrorState();
		if (isLoading) return <SkeletonFeedItem />;
		return renderEmptyFeedState();
	};

	return (
		<Container layout={{ flex: 1 }}>
			<BottomSheet
				visible={showPermissionModal}
				onClose={handleMaybeLater}
				icon={{ name: 'notifications' }}
				title={intl.formatMessage(messages.notificationPermissionTitle)}
				description={intl.formatMessage(messages.notificationPermissionDescription)}
				minHeight={0.45}
			>
				<Stack justify="center" align="center" spacing={{ marginTop: '2xl' }}>
					<Button onPress={handleEnableNotifications}>
						{intl.formatMessage(messages.enableNotifications)}
					</Button>
					<Button variant="secondary" onPress={handleMaybeLater}>
						{intl.formatMessage(messages.maybeLater)}
					</Button>
				</Stack>
			</BottomSheet>

			<FlatList
				ListHeaderComponent={
					<Stack gap={0}>
						{shouldShowBanner && (
							<NotificationPermissionBanner
								title={intl.formatMessage(messages.notificationBannerTitle)}
								description={intl.formatMessage(messages.notificationBannerDescription)}
								actionText={intl.formatMessage(messages.notificationBannerAction)}
								onPress={handleOpenSettings}
								onDismiss={handleDismissBanner}
								style={{ marginTop: 12 }}
							/>
						)}
						<ActiveEventsCarousel
							onRefresh={handleActiveEventsRefresh}
							onDataChange={handleActiveEventsDataChange}
						/>
						<UpcomingEventsCarousel onRefresh={handleCarouselRefresh} collapsed={hasActiveEvents} />
					</Stack>
				}
				ListEmptyComponent={getListEmptyComponent()}
				data={events}
				renderItem={(item) => (
					<FeedItem
						data={item}
						onPress={(imageIndex, pov) => handleFeedItemPress(item.item.id, imageIndex, pov)}
						onPipDragStart={handlePipDragStart}
						onPipDragEnd={handlePipDragEnd}
					/>
				)}
				scrollEnabled={isScrollEnabled}
				showsVerticalScrollIndicator={false}
				contentContainerStyle={{ flexGrow: 1 }}
				refreshing={refreshing}
				onRefresh={handleRefresh}
				onEndReached={loadMoreEvents}
				onEndReachedThreshold={0.5}
				ListFooterComponent={loadingMore ? <SkeletonFeedItem /> : null}
			/>
		</Container>
	);
};
export default FeedScreen;
