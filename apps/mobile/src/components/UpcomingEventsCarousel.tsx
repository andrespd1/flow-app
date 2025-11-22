import { FlatList, Pressable, ListRenderItem, View, StyleSheet } from 'react-native';
import { Stack, Text } from './base';
import { useTheme } from '@src/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { UpcomingEvent } from '@flow/shared';
import { useCallback, useMemo, useEffect, useState } from 'react';
import { defineMessages, FormattedMessage } from 'react-intl';
import { eventsService } from '@src/services/eventsService';
import SkeletonUpcomingEventsCarousel from '@src/skeletons/SkeletonUpcomingEventsCarousel';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '@src/navigation/AppNavigator';

const CARD_DIMENSIONS = {
	width: 180,
};

interface EventDateInfo {
	day: number;
	month: string;
	time: string;
}

const SCOPE = 'flow.components.UpcomingEventsCarousel';
const messages = defineMessages({
	title: {
		id: `${SCOPE}.title`,
		defaultMessage: 'Upcoming events',
	},
	attendees: {
		id: `${SCOPE}.attendees`,
		defaultMessage: '{attendeesCount} attendees',
	},
});

interface UpcomingEventsCarouselProps {
	onRefresh?: (refreshFn: () => Promise<void>) => void;
}

type NavigationProp = StackNavigationProp<RootStackParamList>;

const UpcomingEventsCarousel = ({ onRefresh }: UpcomingEventsCarouselProps) => {
	// State
	const [events, setEvents] = useState<UpcomingEvent[]>([]);
	const [loading, setLoading] = useState(true);
	const [nextCursor, setNextCursor] = useState<string | undefined>();
	const [loadingMore, setLoadingMore] = useState(false);

	// Hooks
	const { theme } = useTheme();
	const navigation = useNavigation<NavigationProp>();

	// Functions
	const fetchUpcomingEvents = useCallback(async () => {
		try {
			setLoading(true);
			const response = await eventsService.getUpcomingEvents(undefined, 10);
			if (response.success && response.events) {
				setEvents(response.events);
				setNextCursor(response.pagination?.nextCursor);
			}
		} catch (error) {
			console.error('Error fetching upcoming events:', error);
		} finally {
			setLoading(false);
		}
	}, []);

	// Effects
	useEffect(() => {
		fetchUpcomingEvents();
	}, [fetchUpcomingEvents]);

	useEffect(() => {
		if (onRefresh) {
			onRefresh(fetchUpcomingEvents);
		}
	}, [onRefresh, fetchUpcomingEvents]);

	const loadMoreEvents = useCallback(async () => {
		if (loadingMore || !nextCursor) return;

		try {
			setLoadingMore(true);
			const response = await eventsService.getUpcomingEvents(nextCursor, 10);

			if (response.success && response.events) {
				setEvents((prevEvents) => [...prevEvents, ...response.events!]);
				setNextCursor(response.pagination?.nextCursor);
			}
		} catch (error) {
			console.error('Error loading more events:', error);
		} finally {
			setLoadingMore(false);
		}
	}, [loadingMore, nextCursor]);

	// Styles
	const styles = useMemo(
		() =>
			StyleSheet.create({
				cardGradient: {
					width: CARD_DIMENSIONS.width,
					borderRadius: 12,
					padding: 12,
					justifyContent: 'center',
					gap: 6,
					marginRight: 12,
				},
				fullWidth: {
					width: '100%',
				},
				typeBadge: {
					paddingVertical: 4,
					paddingHorizontal: 6,
					backgroundColor: theme.colors.eventsCarousel.typeBadgeBg,
					borderRadius: 12,
				},
				statusDot: {
					width: 6,
					height: 6,
					borderRadius: 3,
					backgroundColor: theme.colors.eventsCarousel.confirmedStatusBadgeBg,
				},
				countBadge: {
					paddingVertical: 4,
					paddingHorizontal: 6,
					backgroundColor: theme.colors.eventsCarousel.countBadgeBg,
					borderRadius: 12,
				},
				pendingBadge: {
					paddingVertical: 4,
					paddingHorizontal: 6,
					backgroundColor: theme.colors.eventsCarousel.pendingBadgeBg,
					borderRadius: 12,
				},
				flatList: {
					paddingTop: 8,
					paddingBottom: 4,
					flexGrow: 0,
				},
				titleText: {
					color: theme.colors.eventsCarousel.title,
				},
			}),
		[theme],
	);

	// Data processing
	const eventDateMap = useMemo(() => {
		const mapping = new Map<string, EventDateInfo>();
		for (const event of events) {
			const date = new Date(event.startDateUtc);
			mapping.set(event.id, {
				day: date.getDate(),
				month: date.toLocaleString('default', { month: 'short' }).toLocaleUpperCase(),
				time: `${date.getHours().toString().padStart(2, '0')}:${date
					.getUTCMinutes()
					.toString()
					.padStart(2, '0')}`,
			});
		}
		return mapping;
	}, [events]);

	// Helper functions
	const getGradientColor = useCallback(
		(eventType: string | null) => {
			const gradients = theme.colors.eventsCarousel.gradients;
			return gradients?.[eventType as keyof typeof gradients] ?? gradients.party;
		},
		[theme],
	);

	// Render functions
	const renderItem: ListRenderItem<UpcomingEvent> = useCallback(
		({ item }) => (
			<Pressable
				key={item.id}
				onPress={() => {
					if (item.id) navigation.navigate('EventDetails', { eventId: item.id });
				}}
			>
				<LinearGradient colors={getGradientColor(item.eventType)} style={styles.cardGradient}>
					{/* Header */}
					<Stack direction="horizontal" justify="space-between" align="center" style={styles.fullWidth}>
						<Stack direction="horizontal" align="center" gap={'xs'}>
							<View style={styles.typeBadge}>
								<Text weight="bold" size="xs">
									{item.eventType?.toUpperCase()}
								</Text>
							</View>
							{item.isAccepted && <View style={styles.statusDot} />}
						</Stack>
						<Text weight="bold">{eventDateMap.get(item.id)?.time}</Text>
					</Stack>
					{/* Body */}
					<Stack style={styles.fullWidth} gap={'xxs'} flex>
						<Text weight="semibold" size="xl" numberOfLines={1}>
							{item.title}
						</Text>
						<Stack direction="horizontal" gap={'xxs'} align="center">
							<Text weight="bold" size="lg">
								{eventDateMap.get(item.id)?.day}
							</Text>
							<Text size="xs2" weight="bold" numberOfLines={1} style={{ flex: 1 }}>
								{`${eventDateMap.get(item.id)?.month} • ${item.locationPlace.displayName}`}
							</Text>
						</Stack>
					</Stack>
					{/* Footer */}
					<Stack direction="horizontal" style={styles.fullWidth} justify="space-between">
						<View style={styles.countBadge}>
							<Text weight="bold" size="sm">
								<FormattedMessage {...messages.attendees} values={{ attendeesCount: item.attendeesCount }} />
							</Text>
						</View>
						{!item.isAccepted && (
							<View style={styles.pendingBadge}>
								<Text weight="bold" size="sm">
									Pending
								</Text>
							</View>
						)}
					</Stack>
				</LinearGradient>
			</Pressable>
		),
		[eventDateMap, getGradientColor],
	);
	if (loading) return <SkeletonUpcomingEventsCarousel />;
	if (!events?.length) return null;

	return (
		// Container
		<Stack spacing={{ paddingVertical: 'lg', paddingLeft: 'xl' }}>
			<Text weight="semibold" size="2xl" style={styles.titleText}>
				<FormattedMessage {...messages.title} />
			</Text>
			<FlatList
				style={styles.flatList}
				data={events}
				renderItem={renderItem}
				keyExtractor={(item: UpcomingEvent) => item.id}
				showsHorizontalScrollIndicator={false}
				onEndReached={loadMoreEvents}
				onEndReachedThreshold={0.5}
				horizontal
			/>
		</Stack>
	);
};
export default UpcomingEventsCarousel;
