import { BottomSheet, Container } from '@src/components';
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
import SkeletonEventDetails from '@src/skeletons/SkeletonEventDetails';
import { useIntl } from 'react-intl';
import messages from './eventDetailsMessage';
import DetailsTab from './tabs/DetailsTab';
import GuestsTab from './tabs/GuestsTab';
import EventDetailsOptionsView from './options/EventDetailsOptionsView';
import { useAuth } from '@src/contexts/AuthContext';
import { useModalReducer } from './options/useModalReducer';

type ScreenRouteProp = RouteProp<FeedStackParamList, 'EventDetails'>;
type ScreenNavigationProp = StackNavigationProp<FeedStackParamList, 'EventDetails'>;

const EventDetailsScreen = () => {
	const intl = useIntl();
	const { user } = useAuth();
	const [selectedTab, setSelectedTab] = useState('gallery');
	const [openInviteModal, setOpenInviteModal] = useState(false);
	const [eventDetails, setEventDetails] = useState<GetEventDetailsResponse | null>(null);
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [refreshing, setRefreshing] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);
	const [refreshToken, setRefreshToken] = useState<number>(0);
	const [isOpenOptionsModal, setIsOpenOptionsModal] = useState(false);
	const [modalState, dispatchModalAction] = useModalReducer();
	const hasHandledInitialModal = useRef(false);

	const route = useRoute<ScreenRouteProp>();
	const navigation = useNavigation<ScreenNavigationProp>();
	const { eventId, openInviteModal: shouldOpenInviteModal, initialIndex, initialPov, refresh } = route.params;

	const isHost = useMemo(() => {
		return user?.id === eventDetails?.details?.creator?.id;
	}, [user?.id, eventDetails?.details?.creator?.id]);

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

	const fetchEventDetails = useCallback(async () => {
		setIsLoading(true);
		setError(null);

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
		}
	}, [eventId]);

	const handleRefresh = useCallback(async () => {
		setRefreshing(true);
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
			setRefreshing(false);
		}
	}, [eventId]);

	useEffect(() => {
		fetchEventDetails();
	}, [fetchEventDetails]);

	useEffect(() => {
		if (shouldOpenInviteModal && !isLoading && eventDetails && !hasHandledInitialModal.current) {
			setSelectedTab('guests');
			setOpenInviteModal(true);
			hasHandledInitialModal.current = true;
		}
	}, [shouldOpenInviteModal, isLoading, eventDetails]);

	useEffect(() => {
		if (refresh) {
			fetchEventDetails();
		}
	}, [refresh, fetchEventDetails]);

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

	if (isLoading) {
		return <SkeletonEventDetails />;
	}

	return (
		<ScrollView
			showsVerticalScrollIndicator={false}
			contentContainerStyle={{ flexGrow: 1 }}
			refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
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
						setSelectedValue={setSelectedTab}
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
					}}
				>
					<View style={{ flex: 1, width: '100%', paddingTop: 24 }}>{tabToRender}</View>
				</EventDetailsProvider>
			</Container>
		</ScrollView>
	);
};
export default EventDetailsScreen;
