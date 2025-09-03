import { FlatList, Pressable, ListRenderItem, View, StyleSheet } from 'react-native';
import { Stack, Text } from './base';
import { useTheme } from '@src/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { UpcomingEvent } from '@flow/shared';
import { useCallback, useMemo, useEffect, useState } from 'react';
import { defineMessages, FormattedMessage } from 'react-intl';
import { eventsService } from '@src/services/eventsService';
import SkeletonUpcomingEventsCarousel from '@src/skeletons/SkeletonUpcomingEventsCarousel';

const CARD_DIMENSIONS = {
	width: 180,
	height: 115,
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
	guests: {
		id: `${SCOPE}.guests`,
		defaultMessage: '{guestsCount} guests',
	},
});

const UpcomingEventsCarousel = () => {
	// State
	const [events, setEvents] = useState<UpcomingEvent[]>([]);
	const [loading, setLoading] = useState(true);
	const [currentPage, setCurrentPage] = useState(1);
	const [hasMoreEvents, setHasMoreEvents] = useState(false);
	const [loadingMore, setLoadingMore] = useState(false);

	// Hooks
	const { theme } = useTheme();

	// Effects
	useEffect(() => {
		const fetchData = async () => {
			try {
				setLoading(true);
				const response = await eventsService.getUpcomingEvents(1, 10);
				if (response.success && response.events) {
					setEvents(response.events);
					setHasMoreEvents(response.pagination?.hasNext ?? false);
				}
			} catch (error) {
				console.error('Error fetching upcoming events:', error);
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, []);

	// Functions
	const loadMoreEvents = useCallback(async () => {
		if (loadingMore || !hasMoreEvents) return;

		try {
			setLoadingMore(true);
			const nextPage = currentPage + 1;
			const response = await eventsService.getUpcomingEvents(nextPage, 10);

			if (response.success && response.events) {
				setEvents((prevEvents) => [...prevEvents, ...response.events!]);
				setCurrentPage(nextPage);
				setHasMoreEvents(response.pagination?.hasNext ?? false);
			}
		} catch (error) {
			console.error('Error loading more events:', error);
		} finally {
			setLoadingMore(false);
		}
	}, [loadingMore, hasMoreEvents, currentPage]);

	// Styles
	const styles = useMemo(
		() =>
			StyleSheet.create({
				cardGradient: {
					width: CARD_DIMENSIONS.width,
					height: CARD_DIMENSIONS.height,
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
		events.forEach((event) => {
			const date = new Date(event.startDate);
			mapping.set(event.id, {
				day: date.getDate(),
				month: date.toLocaleString('default', { month: 'short' }).toLocaleUpperCase(),
				time: `${date.getUTCHours().toString().padStart(2, '0')}:${date
					.getUTCMinutes()
					.toString()
					.padStart(2, '0')}`,
			});
		});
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
			<Pressable key={item.id} onPress={() => {}}>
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
						<Text weight="semibold" size="xl">
							{item.title}
						</Text>
						<Stack direction="horizontal" gap={'xxs'} align="center">
							<Text weight="bold" size="lg">
								{eventDateMap.get(item.id)?.day}
							</Text>
							<Text size="xs2" weight="bold">
								{`${eventDateMap.get(item.id)?.month} • ${item.locationName}`}
							</Text>
						</Stack>
					</Stack>
					{/* Footer */}
					<Stack direction="horizontal" style={styles.fullWidth} justify="space-between">
						<View style={styles.countBadge}>
							<Text weight="bold" size="sm">
								<FormattedMessage {...messages.guests} values={{ guestsCount: item.guestsCount }} />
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
		<Stack spacing={{ paddingVertical: 'lg', paddingLeft: 'xl' }} debug>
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
				pagingEnabled
				horizontal
			/>
		</Stack>
	);
};
export default UpcomingEventsCarousel;
