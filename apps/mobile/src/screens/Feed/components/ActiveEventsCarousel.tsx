import { FlatList, Pressable, View, Dimensions, StyleSheet, ListRenderItem } from 'react-native';
import { useCallback, useMemo, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon, Stack, Text, UserAvatarGroup, PaginationDots } from '@src/components';
import { useTheme } from '@src/theme';
import { ActiveEvent } from '@flow/shared';
import { calculateElapsedTime } from '@src/utils/dateUtils';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { defineMessages, FormattedMessage } from 'react-intl';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = Math.min(320, SCREEN_WIDTH - 48);

// Mock data for testing
const MOCK_ACTIVE_EVENTS: ActiveEvent[] = [
	{
		id: '1',
		title: "Sofia's 22 Birthday",
		eventType: 'party',
		startDateUtc: new Date(Date.now() - 2 * 60 * 60 * 1000 - 15 * 60 * 1000).toISOString(), // 2h 15m ago
		timezone: 'America/Bogota',
		locationPlace: {
			displayName: 'Theatron',
			city: 'Bogota',
		},
		attendeeProfilePictures: [
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
		],
		photosCount: 23,
	},
	{
		id: '2',
		title: 'Gaming Tournament Night',
		eventType: 'gaming',
		startDateUtc: new Date(Date.now() - 1 * 60 * 60 * 1000 - 30 * 60 * 1000).toISOString(), // 1h 30m ago
		timezone: 'America/Bogota',
		locationPlace: {
			displayName: 'GameZone Arena',
			city: 'Medellin',
		},
		attendeeProfilePictures: [
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
		],
		photosCount: 12,
	},
	{
		id: '3',
		title: 'Beach Volleyball & BBQ',
		eventType: 'outdoor',
		startDateUtc: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3h ago
		timezone: 'America/Bogota',
		locationPlace: {
			displayName: 'Cartagena Beach',
			city: 'Cartagena',
		},
		attendeeProfilePictures: [
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
			'https://storage.googleapis.com/flow-users-profile-pictures/assets/user_deafult_pp.png',
		],
		photosCount: 45,
	},
];

const SCOPE = 'flow.components.ActiveEventsCarousel';
const messages = defineMessages({
	photos: {
		id: `${SCOPE}.photos`,
		defaultMessage: '{photosCount} photos',
	},
	active: {
		id: `${SCOPE}.active`,
		defaultMessage: '● ACTIVE',
	},
});

interface ActiveEventsCarouselProps {
	data: ActiveEvent[];
	isLoading?: boolean;
}

const ActiveEventsCarousel = ({
	data = MOCK_ACTIVE_EVENTS,
	isLoading = false,
}: ActiveEventsCarouselProps) => {
	const { theme } = useTheme();
	const navigation = useNavigation();
	const [selectedIndex, setSelectedIndex] = useState(0);

	// Handler for viewable items changed
	const handleViewableItemsChanged = useCallback(({ viewableItems }: any) => {
		if (viewableItems.length > 0) {
			setSelectedIndex(viewableItems[0].index ?? 0);
		}
	}, []);

	const getGradientColor = useCallback(
		(eventType: string | null) => {
			const gradients = theme.colors.eventsCarousel.gradients;
			return gradients?.[eventType as keyof typeof gradients] ?? gradients.party;
		},
		[theme],
	);

	// Memoized styles
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					alignItems: 'center',
					justifyContent: 'center',
					paddingTop: 8,
				},
				titleText: {
					color: theme.colors.activeEventsCarousel.statusBadgeBg,
					paddingTop: 12,
					paddingLeft: 16,
				},
				cardContainer: {
					marginHorizontal: (SCREEN_WIDTH - CARD_WIDTH) / 2,
					justifyContent: 'center',
					alignItems: 'center',
				},
				cardGradient: {
					width: CARD_WIDTH,
					borderRadius: 12,
					padding: 12,
					justifyContent: 'center',
					gap: 6,
				},
				fullWidth: {
					width: '100%',
				},
				statusBadge: {
					paddingVertical: 4,
					paddingHorizontal: 6,
					backgroundColor: theme.colors.activeEventsCarousel.statusBadgeBg,
					borderRadius: 20,
				},
				photosBadge: {
					paddingVertical: 6,
					paddingHorizontal: 8,
					backgroundColor: theme.colors.activeEventsCarousel.photosBadgeBg,
					borderRadius: 20,
				},
			}),
		[theme],
	);

	// Render individual event card
	const renderItem: ListRenderItem<ActiveEvent> = useCallback(
		({ item }) => {
			const elapsedTime = calculateElapsedTime(item.startDateUtc);

			return (
				<View style={styles.cardContainer}>
					<Pressable
						key={item.id}
						onPress={() => {
							if (item.id) {
								navigation.dispatch(
									CommonActions.navigate({
										name: 'FeedTab',
										params: {
											screen: 'EventDetails',
											params: { eventId: item.id },
										},
									}),
								);
							}
						}}
					>
						<LinearGradient colors={getGradientColor(item.eventType)} style={styles.cardGradient}>
							{/* Header */}
							<Stack direction="horizontal" justify="space-between" align="center" style={styles.fullWidth}>
								<View style={styles.statusBadge}>
									<Text
										weight="bold"
										size="xs"
										style={{ color: theme.colors.activeEventsCarousel.statusText }}
									>
										<FormattedMessage {...messages.active} />
									</Text>
								</View>
								<Text
									weight="regular"
									size="md"
									style={{ color: theme.colors.activeEventsCarousel.timeText }}
								>
									{elapsedTime}
								</Text>
							</Stack>

							{/* Body */}
							<Stack style={styles.fullWidth} gap="xxs">
								<Text
									weight="bold"
									size="2xl"
									numberOfLines={1}
									style={{ color: theme.colors.activeEventsCarousel.title }}
								>
									{item.title}
								</Text>
								<Stack direction="horizontal" gap="xxs" align="center" spacing={{ marginVertical: 'xs' }}>
									<Icon name="pin" size="md" color={theme.colors.activeEventsCarousel.locationText} />
									<Text
										weight="bold"
										size="md"
										numberOfLines={1}
										style={{ flex: 1, color: theme.colors.activeEventsCarousel.locationText }}
									>
										{item.locationPlace.displayName}, {item.locationPlace.city}
									</Text>
								</Stack>
							</Stack>

							{/* Footer */}
							<Stack direction="horizontal" style={styles.fullWidth} justify="space-between" align="center">
								<UserAvatarGroup profilePictureUrls={item.attendeeProfilePictures} size={28} />
								<Stack direction="horizontal" gap="xs" align="center" style={styles.photosBadge}>
									<Icon name="camera" size="sm" color={theme.colors.activeEventsCarousel.photosText} />
									<Text
										weight="bold"
										size="sm"
										style={{ color: theme.colors.activeEventsCarousel.photosText }}
									>
										<FormattedMessage
											{...messages.photos}
											values={{ photosCount: item.photosCount > 99 ? '+99' : item.photosCount }}
										/>
									</Text>
								</Stack>
							</Stack>
						</LinearGradient>
					</Pressable>
				</View>
			);
		},
		[getGradientColor, navigation, styles, theme],
	);

	if (!data.length) return null;

	return (
		<Stack justify="center" spacing={{ paddingBottom: 'lg' }}>
			<Text weight="semibold" size="2xl" style={styles.titleText}>
				● Happening now
			</Text>
			<Stack spacing={{ paddingTop: 'sm' }} justify="center" align="center">
				<FlatList
					data={data}
					renderItem={renderItem}
					keyExtractor={(item: ActiveEvent) => item.id}
					horizontal
					showsHorizontalScrollIndicator={false}
					decelerationRate="fast"
					onViewableItemsChanged={handleViewableItemsChanged}
					snapToInterval={SCREEN_WIDTH}
				/>
				<PaginationDots totalItems={data.length} selectedIndex={selectedIndex} variant="listing" />
			</Stack>
		</Stack>
	);
};

export default ActiveEventsCarousel;
