import { FlatList, Pressable, View, Dimensions, StyleSheet, ListRenderItem } from 'react-native';
import { useCallback, useMemo, useState, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon, Stack, Text, UserAvatarGroup, PaginationDots } from '@src/components';
import { useTheme } from '@src/theme';
import { ActiveEvent } from '@flow/shared';
import { calculateElapsedTime } from '@src/utils/dateUtils';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { defineMessages, FormattedMessage } from 'react-intl';
import { eventsService } from '@src/services/eventsService';
import SkeletonActiveEventsCarousel from '@src/skeletons/SkeletonActiveEventsCarousel';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = Math.min(320, SCREEN_WIDTH - 48);

const SCOPE = 'flow.components.ActiveEventsCarousel';
const messages = defineMessages({
	photoPrompts: {
		id: `${SCOPE}.photoPrompts`,
		defaultMessage: '{photosCount} missions',
	},
	active: {
		id: `${SCOPE}.active`,
		defaultMessage: '● ACTIVE',
	},
});

interface ActiveEventsCarouselProps {
	onRefresh?: (refreshFn: () => Promise<void>) => void;
	onDataChange?: (hasData: boolean) => void;
}

const ActiveEventsCarousel = ({ onRefresh, onDataChange }: ActiveEventsCarouselProps) => {
	const { theme } = useTheme();
	const navigation = useNavigation();
	const [selectedIndex, setSelectedIndex] = useState(0);
	const [data, setData] = useState<ActiveEvent[]>([]);
	const [loading, setLoading] = useState(true);

	// Fetch active events
	const fetchActiveEvents = useCallback(async () => {
		try {
			setLoading(true);
			const response = await eventsService.getActiveEvents();
			if (response.success && response.events) {
				setData(response.events);
			}
		} catch (error) {
			console.error('Error fetching active events:', error);
		} finally {
			setLoading(false);
		}
	}, []);

	// Fetch on mount
	useEffect(() => {
		fetchActiveEvents();
	}, [fetchActiveEvents]);

	// Register refresh function with parent
	useEffect(() => {
		if (onRefresh) {
			onRefresh(fetchActiveEvents);
		}
	}, [onRefresh, fetchActiveEvents]);

	// Notify parent when data changes
	useEffect(() => {
		if (onDataChange) {
			onDataChange(data.length > 0);
		}
	}, [data, onDataChange]);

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
									<Icon
										name="route"
										library="material"
										size="sm"
										color={theme.colors.activeEventsCarousel.photosText}
									/>
									<Text
										weight="bold"
										size="sm"
										style={{ color: theme.colors.activeEventsCarousel.photosText }}
									>
										<FormattedMessage
											{...messages.photoPrompts}
											values={{ photosCount: item.photoPromptsCount > 99 ? '+99' : item.photoPromptsCount }}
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

	if (loading) return <SkeletonActiveEventsCarousel />;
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
