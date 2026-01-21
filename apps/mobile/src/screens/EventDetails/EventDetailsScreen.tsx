import { BottomSheet, Container, Button } from '@src/components';
import { Text, Icon } from '@src/components/base';
import SegmentedControl, { SegmentedControlItem } from '@src/components/SegmentedControl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, ScrollView, RefreshControl } from 'react-native';
import GalleryTab from './tabs/GalleryTab';
import { RouteProp, useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { FeedStackParamList, StackScreenOptions } from '@src/navigation/types';
import { GetEventDetailsResponse } from '@flow/shared/responses';
import { eventsService } from '@src/services/eventsService';
import { EventDetailsProvider } from './EventDetailsContext';
import { photoUploadQueue } from '@src/services/queues';
import { useAutoRefreshOnReconnect } from '@src/hooks/useAutoRefreshOnReconnect';
import SkeletonEventDetails from '@src/skeletons/SkeletonEventDetails';
import { useIntl } from 'react-intl';
import messages from './eventDetailsMessage';
import DetailsTab from './tabs/DetailsTab';
import GuestsTab from './tabs/GuestsTab';
import EventDetailsOptionsView from './options/EventDetailsOptionsView';
import { useAuth } from '@src/contexts/AuthContext';
import { useModalReducer } from './options/useModalReducer';
import { useTheme } from '@src/theme';
import { analyticsService } from '@src/services';
import { syncPhotoPromptNotifications } from '@src/utils/photoPromptNotifications';

type ScreenRouteProp = RouteProp<FeedStackParamList, 'EventDetails'>;
type ScreenNavigationProp = StackNavigationProp<FeedStackParamList, 'EventDetails'>;

const EventDetailsScreen = () => {
	const intl = useIntl();
	const { user } = useAuth();
	const { theme } = useTheme();
	const [selectedTab, setSelectedTab] = useState<'gallery' | 'details' | 'guests'>('gallery');
	const [openInviteModal, setOpenInviteModal] = useState(false);
	const [eventDetails, setEventDetails] = useState<GetEventDetailsResponse | null>(null);
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [refreshing, setRefreshing] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);
	const [refreshToken, setRefreshToken] = useState<number>(0);
	const [isOpenOptionsModal, setIsOpenOptionsModal] = useState(false);
	const [modalState, dispatchModalAction] = useModalReducer();
	const hasHandledInitialModal = useRef(false);
	const [isScrollEnabled, setIsScrollEnabled] = useState(true);

	const handlePipDragStart = useCallback(() => {
		setIsScrollEnabled(false);
	}, []);

	const handlePipDragEnd = useCallback(() => {
		setIsScrollEnabled(true);
	}, []);

	const route = useRoute<ScreenRouteProp>();
	const navigation = useNavigation<ScreenNavigationProp>();
	const {
		eventId,
		openInviteModal: shouldOpenInviteModal,
		initialIndex,
		initialPov,
		refresh,
		initialEventDetails,
		initialTab,
	} = route.params;

	const isHost = useMemo(() => {
		return user?.id === eventDetails?.details?.creator?.id;
	}, [user?.id, eventDetails?.details?.creator?.id]);

	const userRole = useMemo((): 'creator' | 'invited' | 'participant' => {
		if (isHost) return 'creator';
		const currentUserGuest = eventDetails?.guests?.users.find((guest) => guest.id === user?.id);
		if (currentUserGuest?.invitationStatus === 'PENDING') return 'invited';
		return 'participant';
	}, [isHost, eventDetails?.guests?.users, user?.id]);

	const TABS_OPTIONS: SegmentedControlItem[] = useMemo(
		() => [
			{
				icon: { name: 'images-outline' },
				label: intl.formatMessage(messages.tabs.galleryLabel),
				value: 'gallery',
			},
			{
				icon: { name: 'information-circle-outline' },
				label: intl.formatMessage(messages.tabs.detailsLabel),
				value: 'details',
			},
			{
				icon: { name: 'people-outline' },
				label: intl.formatMessage(messages.tabs.guestsLabel),
				value: 'guests',
			},
		],
		[intl],
	);

	const tabToRender = useMemo(() => {
		switch (selectedTab) {
			case 'gallery':
				return <GalleryTab />;
			case 'details':
				return <DetailsTab />;
			case 'guests':
				return <GuestsTab />;
		}
	}, [selectedTab]);

	const fetchEventDetails = useCallback(
		async (isRefreshing?: boolean) => {
			setIsLoading(true);
			setError(null);
			setRefreshing(!!isRefreshing);

			try {
				const response = await eventsService.getEventDetails(eventId);

				if (response.success) {
					setEventDetails(response);
					setRefreshToken((prev) => prev + 1);
				} else {
					setError(response.error || 'Failed to load event details');
				}
			} catch (err) {
				setError('An error occurred while loading event details');
			} finally {
				setIsLoading(false);
				setRefreshing(false);
			}
		},
		[eventId],
	);

	useEffect(() => {
		if (initialEventDetails) setEventDetails(initialEventDetails);
		fetchEventDetails();
	}, [fetchEventDetails]);

	useEffect(() => {
		if (eventDetails?.success && eventDetails?.gallery?.photoPrompts && user?.id) {
			const notificationPrefix = intl.formatMessage(messages.notifications.photoPromptPrefix);
			syncPhotoPromptNotifications(eventId, eventDetails.gallery.photoPrompts, user.id, notificationPrefix);
		}
	}, [eventDetails?.success, eventDetails?.gallery?.photoPrompts, eventId, user?.id, intl]);

	// Track event details viewed
	useEffect(() => {
		if (eventDetails?.success && eventDetails?.details?.id) {
			analyticsService.track('event_details_viewed', {
				event_id: eventDetails.details.id,
				initial_tab: initialTab || 'gallery',
				user_role: userRole,
			});
		}
	}, [eventDetails?.success, eventDetails?.details?.id, initialTab, userRole]);

	useEffect(() => {
		if (shouldOpenInviteModal && !isLoading && eventDetails && !hasHandledInitialModal.current) {
			setSelectedTab('guests');
			setOpenInviteModal(true);
			hasHandledInitialModal.current = true;
		}
	}, [shouldOpenInviteModal, isLoading, eventDetails]);

	useEffect(() => {
		if (initialTab) {
			setSelectedTab(initialTab);
		}
	}, [initialTab]);

	useEffect(() => {
		if (refresh) {
			fetchEventDetails(true);
		}
	}, [refresh]);

	useEffect(() => {
		photoUploadQueue.processQueue().catch((error: unknown) => {
			console.error('Queue processing failed:', error);
		});
	}, []);

	// Auto-refresh on network reconnection
	useAutoRefreshOnReconnect(() => fetchEventDetails(true), {
		message: 'Back online',
		enabled: true,
	});

	useFocusEffect(
		useCallback(() => {
			navigation.setOptions({
				title: eventDetails?.details?.title,
				titleLoading: isLoading,
				actions: [{ icon: 'ellipsis-vertical', onPress: () => setIsOpenOptionsModal(true) }],
				showNotifications: false,
			} as Partial<StackScreenOptions>);
		}, [navigation, isLoading, eventDetails?.details?.title]),
	);

	if (!eventId) {
		navigation.goBack();
		return null;
	}

	if (isLoading) {
		return <SkeletonEventDetails />;
	}

	if (!eventDetails?.success || error) {
		return (
			<Container centerHorizontal centerVertical spacing={{ padding: 'xl' }}>
				<View style={{ alignItems: 'center', gap: 24, maxWidth: 320 }}>
					<Icon name="alert-circle-outline" size="4xl" color="error" />
					<View style={{ alignItems: 'center', gap: 8 }}>
						<Text size="2xl" weight="semibold" align="center">
							{intl.formatMessage(messages.errorState.title)}
						</Text>
						<Text size="md" align="center" style={{ color: theme.colors.textSecondary }}>
							{intl.formatMessage(messages.errorState.description)}
						</Text>
					</View>
					<Button
						onPress={() => fetchEventDetails(true)}
						icon={{ name: 'refresh-outline' }}
						iconDirection="left"
					>
						{intl.formatMessage(messages.errorState.retryButton)}
					</Button>
				</View>
			</Container>
		);
	}

	return (
		<ScrollView
			scrollEnabled={isScrollEnabled}
			showsVerticalScrollIndicator={false}
			contentContainerStyle={{ flexGrow: 1 }}
			refreshControl={
				<RefreshControl
					refreshing={refreshing}
					onRefresh={() => {
						fetchEventDetails(true);
					}}
				/>
			}
		>
			<Container centerHorizontal spacing={{ paddingTop: '2xl' }}>
				<BottomSheet
					visible={isOpenOptionsModal}
					onClose={() => {
						setIsOpenOptionsModal(false);
					}}
					minHeight={modalState.height}
					isExpandable={false}
					icon={modalState.icon}
					title={modalState.title}
					description={modalState.description}
					closeButton={modalState.showCloseButton}
				>
					<EventDetailsOptionsView
						eventId={eventDetails?.details?.id}
						eventStatus={eventDetails?.details?.status}
						isHost={isHost}
						dispatchModalAction={dispatchModalAction}
						setIsOpenOptionsModal={setIsOpenOptionsModal}
					/>
				</BottomSheet>
				<View>
					<SegmentedControl
						items={TABS_OPTIONS}
						selectedValue={selectedTab}
						setSelectedValue={(value) => {
							const newTab = value as 'gallery' | 'details' | 'guests';
							setSelectedTab(newTab);

							// Track tab change
							if (eventDetails?.details?.id) {
								analyticsService.track('event_details_tab_changed', {
									event_id: eventDetails.details.id,
									to_tab: newTab,
								});
							}
						}}
					/>
				</View>
				<EventDetailsProvider
					value={{
						details: eventDetails?.details ?? null,
						gallery: eventDetails?.gallery ?? null,
						guests: eventDetails?.guests ?? null,
						isLoading,
						error,
						refetch: fetchEventDetails,
						refreshToken,
						selectedTab,
						setSelectedTab,
						openInviteModal,
						setOpenInviteModal,
						initialIndex,
						initialPov,
						onPipDragStart: handlePipDragStart,
						onPipDragEnd: handlePipDragEnd,
					}}
				>
					<View style={{ flex: 1, width: '100%', paddingTop: 24 }}>{tabToRender}</View>
				</EventDetailsProvider>
			</Container>
		</ScrollView>
	);
};
export default EventDetailsScreen;
