import { Container } from '@src/components';
import SegmentedControl, { SegmentedControlItem } from '@src/components/SegmentedControl';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { View, ScrollView, RefreshControl } from 'react-native';
import GalleryTab from './tabs/GalleryTab';
import { NavigationProp, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '@src/navigation/AppNavigator';
import { GetEventDetailsResponse } from '@flow/shared/responses';
import { eventsService } from '@src/services/eventsService';
import { EventDetailsProvider } from './EventDetailsContext';
import SkeletonEventDetails from '@src/skeletons/SkeletonEventDetails';
import { useIntl } from 'react-intl';
import messages from './eventDetailsMessage';
import { useLayout } from '@src/hooks';
import DetailsTab from './tabs/DetailsTab';

type ScreenRouteProp = RouteProp<RootStackParamList, 'EventDetails'>;
type ScreenNavigationProp = NavigationProp<RootStackParamList, 'EventDetails'>;

const EventDetailsScreen = () => {
	const intl = useIntl();
	const [selectedTab, setSelectedTab] = useState('gallery');
	const [eventDetails, setEventDetails] = useState<GetEventDetailsResponse | null>(null);
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [refreshing, setRefreshing] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);
	const [refreshToken, setRefreshToken] = useState<number>(0);

	const { setTitle, setOnGoBack } = useLayout();
	const route = useRoute<ScreenRouteProp>();
	const navigation = useNavigation<ScreenNavigationProp>();
	const { eventId } = route.params;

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
				return <></>;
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
		if (isLoading) {
			setTitle({ isLoading: true });
		} else if (eventDetails?.details?.title) {
			setTitle({ customText: eventDetails.details.title });
		}
	}, [isLoading, eventDetails]);

	useEffect(() => {
		setOnGoBack({
			onPress: () => {
				setTitle(null);
				navigation.canGoBack() && navigation.goBack();
			},
		});
	}, [setOnGoBack, setTitle, navigation]);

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
					}}
				>
					<View style={{ flex: 1, width: '100%', paddingTop: 24 }}>{tabToRender}</View>
				</EventDetailsProvider>
			</Container>
		</ScrollView>
	);
};
export default EventDetailsScreen;
