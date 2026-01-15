import { useState, useMemo, useCallback, useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Stack, Text, Icon } from '@src/components/base';
import { useTheme } from '@src/theme';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import SkeletonCalendarActivity from '@src/skeletons/SkeletonCalendarActivity';
import { defineMessages, useIntl } from 'react-intl';

const SCOPE = 'flow.components.CalendarActivity';
const messages = defineMessages({
	event: {
		id: `${SCOPE}.event`,
		defaultMessage: 'event',
	},
	events: {
		id: `${SCOPE}.events`,
		defaultMessage: 'events',
	},
	sunday: { id: `${SCOPE}.sunday`, defaultMessage: 'S' },
	monday: { id: `${SCOPE}.monday`, defaultMessage: 'M' },
	tuesday: { id: `${SCOPE}.tuesday`, defaultMessage: 'T' },
	wednesday: { id: `${SCOPE}.wednesday`, defaultMessage: 'W' },
	thursday: { id: `${SCOPE}.thursday`, defaultMessage: 'T' },
	friday: { id: `${SCOPE}.friday`, defaultMessage: 'F' },
	saturday: { id: `${SCOPE}.saturday`, defaultMessage: 'S' },
});
import {
	startOfMonth,
	endOfMonth,
	eachDayOfInterval,
	format,
	isSameMonth,
	isSameDay,
	addMonths,
	subMonths,
	isToday,
	startOfWeek,
	endOfWeek,
	isBefore,
} from 'date-fns';
import { eventsService } from '@src/services/eventsService';

interface CalendarActivityProps {
	readonly userId: string;
}

interface DayInfo {
	date: Date;
	isCurrentMonth: boolean;
	isToday: boolean;
	isPast: boolean;
	eventCount: number;
}

const DAYS_OF_WEEK_KEYS = [
	{ key: 'sun', labelKey: 'sunday' as const },
	{ key: 'mon', labelKey: 'monday' as const },
	{ key: 'tue', labelKey: 'tuesday' as const },
	{ key: 'wed', labelKey: 'wednesday' as const },
	{ key: 'thu', labelKey: 'thursday' as const },
	{ key: 'fri', labelKey: 'friday' as const },
	{ key: 'sat', labelKey: 'saturday' as const },
];

export default function CalendarActivity({ userId }: CalendarActivityProps) {
	const { theme } = useTheme();
	const intl = useIntl();
	const [currentMonth, setCurrentMonth] = useState(new Date());
	const [selectedDate, setSelectedDate] = useState<Date | null>(null);
	const [loading, setLoading] = useState(true);
	const [eventsByDate, setEventsByDate] = useState<{ [date: string]: { count: number; eventIds: string[] } }>(
		{},
	);
	const [totalEventsCount, setTotalEventsCount] = useState(0);

	// Fetch monthly summary whenever month changes
	const fetchMonthlySummary = useCallback(async () => {
		if (!userId) {
			return;
		}

		try {
			setLoading(true);
			const month = currentMonth.getMonth() + 1; // getMonth() returns 0-11
			const year = currentMonth.getFullYear();

			const response = await eventsService.getMonthlySummary(userId, month, year);

			if (response.success && response.eventsByDate) {
				setEventsByDate(response.eventsByDate);
				setTotalEventsCount(response.totalEventsCount || 0);
			} else {
				console.warn('No events or error:', response.error);
				setEventsByDate({});
				setTotalEventsCount(0);
			}
		} catch (error) {
			console.error('Error fetching monthly summary:', error);
			setEventsByDate({});
			setTotalEventsCount(0);
		} finally {
			setLoading(false);
		}
	}, [userId, currentMonth]);

	useEffect(() => {
		fetchMonthlySummary();
	}, [fetchMonthlySummary]);

	// Generate calendar days including previous/next month days to fill the grid
	const calendarDays = useMemo(() => {
		const monthStart = startOfMonth(currentMonth);
		const monthEnd = endOfMonth(currentMonth);
		const startDate = startOfWeek(monthStart);
		const endDate = endOfWeek(monthEnd);

		const days = eachDayOfInterval({ start: startDate, end: endDate });

		return days.map((date): DayInfo => {
			const isCurrentMonth = isSameMonth(date, currentMonth);
			const dayIsToday = isToday(date);
			const isPast = isBefore(date, new Date()) && !dayIsToday;

			// Get event count for this date
			const dateStr = format(date, 'yyyy-MM-dd');
			const eventCount = eventsByDate[dateStr]?.count || 0;

			return {
				date,
				isCurrentMonth,
				isToday: dayIsToday,
				isPast,
				eventCount,
			};
		});
	}, [currentMonth, eventsByDate]);

	const handlePreviousMonth = useCallback(() => {
		setCurrentMonth((prev) => subMonths(prev, 1));
	}, []);

	const handleNextMonth = useCallback(() => {
		setCurrentMonth((prev) => addMonths(prev, 1));
	}, []);

	const handleDayPress = useCallback((day: DayInfo) => {
		if (day.isCurrentMonth) {
			setSelectedDate(day.date);
			// TODO: Show events for selected date
		}
	}, []);

	const getDayTextColor = useCallback(
		(day: DayInfo, isSelected: boolean) => {
			if (isSelected) {
				return theme.colors.calendarActivity.textOnSelected;
			}
			if (!day.isCurrentMonth) {
				return theme.colors.calendarActivity.dayTextOtherMonth;
			}
			if (day.isToday) {
				return theme.colors.primary;
			}
			return theme.colors.calendarActivity.dayTextCurrentMonth;
		},
		[theme],
	);

	if (loading) return <SkeletonCalendarActivity />;

	return (
		<Stack gap="md" align="center">
			{/* Calendar Grid */}
			<View style={[styles.calendar, { backgroundColor: theme.colors.calendarActivity.background }]}>
				{/* Navigation Arrows - Positioned Absolutely */}
				<View style={styles.leftArrow}>
					<Pressable onPress={handlePreviousMonth} hitSlop={15}>
						<Icon name="chevron-back" />
					</Pressable>
				</View>

				<View style={styles.rightArrow}>
					<Pressable onPress={handleNextMonth} hitSlop={15}>
						<Icon name="chevron-forward" />
					</Pressable>
				</View>

				{/* Calendar Header - Month and Event Count */}
				<Stack
					direction="horizontal"
					align="center"
					justify="center"
					gap="sm"
					spacing={{ paddingBottom: 'md' }}
				>
					<MaskedView
						maskElement={
							<Text size="md" weight="semibold">
								{format(currentMonth, 'MMMM yyyy')}
							</Text>
						}
					>
						<LinearGradient
							colors={theme.colors.calendarActivity.gradient}
							start={{ x: 0, y: 0 }}
							end={{ x: 1, y: 0 }}
						>
							<Text size="md" weight="semibold" style={{ opacity: 0 }}>
								{format(currentMonth, 'MMMM yyyy')}
							</Text>
						</LinearGradient>
					</MaskedView>
					<MaskedView
						maskElement={
							<Text size="md" weight="semibold">
								•
							</Text>
						}
					>
						<LinearGradient
							colors={theme.colors.calendarActivity.gradient}
							start={{ x: 0, y: 0 }}
							end={{ x: 1, y: 0 }}
						>
							<Text size="md" weight="semibold" style={{ opacity: 0 }}>
								•
							</Text>
						</LinearGradient>
					</MaskedView>
					<MaskedView
						maskElement={
							<Text size="md" weight="semibold">
								{totalEventsCount} {intl.formatMessage(totalEventsCount === 1 ? messages.event : messages.events)}
							</Text>
						}
					>
						<LinearGradient
							colors={theme.colors.calendarActivity.gradient}
							start={{ x: 0, y: 0 }}
							end={{ x: 1, y: 0 }}
						>
							<Text size="md" weight="semibold" style={{ opacity: 0 }}>
								{totalEventsCount} {intl.formatMessage(totalEventsCount === 1 ? messages.event : messages.events)}
							</Text>
						</LinearGradient>
					</MaskedView>
				</Stack>

				{/* Days of Week Header */}
				<View style={styles.gridContainer}>
					<View style={styles.weekDaysRow}>
						{DAYS_OF_WEEK_KEYS.map((day) => (
							<View key={day.key} style={styles.weekDayCell}>
								<Text
									size="sm"
									weight="semibold"
									style={{ color: theme.colors.calendarActivity.weekDayText }}
								>
									{intl.formatMessage(messages[day.labelKey])}
								</Text>
							</View>
						))}
					</View>

					{/* Calendar Days */}
					<View style={styles.daysGrid}>
						{calendarDays.map((day) => {
							const isSelected = selectedDate && isSameDay(day.date, selectedDate);

							return (
								<Pressable
									key={format(day.date, 'yyyy-MM-dd')}
									style={styles.dayCell}
									onPress={() => handleDayPress(day)}
									disabled={!day.isCurrentMonth}
								>
									<View style={styles.dayContent}>
										{/* Selection circle background */}
										{isSelected && day.eventCount === 0 && (
											<View
												style={[styles.selectionCircleSmall, { backgroundColor: theme.colors.primary }]}
											/>
										)}
										{isSelected && day.eventCount > 0 && (
											<View
												style={[styles.selectionCircleLarge, { backgroundColor: theme.colors.primary }]}
											/>
										)}

										<Text
											size="base"
											weight="regular"
											style={{
												color: getDayTextColor(day, !!isSelected),
												opacity: day.isCurrentMonth ? 1 : 0.3,
												textDecorationLine: day.isToday && !isSelected ? 'underline' : 'none',
												textDecorationColor: theme.colors.primary,
												zIndex: 1,
											}}
										>
											{format(day.date, 'd')}
										</Text>

										{/* Activity Indicator - Only render when there are events */}
										{day.isCurrentMonth && day.eventCount > 0 && (
											<Stack
												direction="horizontal"
												align="center"
												gap="xxs"
												style={{ ...styles.activityBadge, zIndex: 1 }}
											>
												{isSelected || day.isPast ? (
													<>
														<Icon
															name="flame"
															library="ionicons"
															size="sm"
															color={
																isSelected
																	? theme.colors.calendarActivity.textOnSelected
																	: theme.colors.success
															}
														/>
														{day.eventCount > 1 && (
															<Text
																size="sm"
																weight="bold"
																style={{
																	color: isSelected
																		? theme.colors.calendarActivity.textOnSelected
																		: theme.colors.success,
																}}
															>
																{day.eventCount}
															</Text>
														)}
													</>
												) : (
													<>
														<MaskedView
															maskElement={
																<Icon
																	name="flame"
																	library="ionicons"
																	size="sm"
																	color={theme.colors.calendarActivity.textOnSelected}
																/>
															}
														>
															<LinearGradient
																colors={theme.colors.calendarActivity.gradient}
																start={{ x: 0, y: 0 }}
																end={{ x: 1, y: 0 }}
															>
																<Icon name="flame" library="ionicons" size="sm" color="transparent" />
															</LinearGradient>
														</MaskedView>
														{day.eventCount > 1 && (
															<MaskedView
																maskElement={
																	<Text size="sm" weight="bold">
																		{day.eventCount}
																	</Text>
																}
															>
																<LinearGradient
																	colors={theme.colors.calendarActivity.gradient}
																	start={{ x: 0, y: 0 }}
																	end={{ x: 1, y: 0 }}
																>
																	<Text size="sm" weight="bold" style={{ opacity: 0 }}>
																		{day.eventCount}
																	</Text>
																</LinearGradient>
															</MaskedView>
														)}
													</>
												)}
											</Stack>
										)}
									</View>
								</Pressable>
							);
						})}
					</View>
				</View>
			</View>
		</Stack>
	);
}

const styles = StyleSheet.create({
	calendar: {
		position: 'relative',
		borderRadius: 20,
		paddingVertical: 16,
		paddingHorizontal: 24,
		width: 378,
	},
	gridContainer: {
		width: 280,
		alignSelf: 'center',
	},
	leftArrow: {
		position: 'absolute',
		left: 12,
		top: '50%',
		transform: [{ translateY: 0 }],
		zIndex: 10,
	},
	rightArrow: {
		position: 'absolute',
		right: 12,
		top: '50%',
		transform: [{ translateY: 0 }],
		zIndex: 10,
	},
	weekDaysRow: {
		flexDirection: 'row',
		marginBottom: 8,
	},
	weekDayCell: {
		flex: 1,
		alignItems: 'center',
		paddingVertical: 8,
	},
	daysGrid: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		columnGap: 0,
		rowGap: 0,
	},
	dayCell: {
		width: `${100 / 7}%`,
		height: 40,
		padding: 0,
	},
	dayContent: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		gap: 1,
		position: 'relative',
	},
	selectionCircleSmall: {
		position: 'absolute',
		borderRadius: 16,
		width: 30,
		height: 30,
		top: '50%',
		left: '50%',
		transform: [{ translateX: -15 }, { translateY: -15 }],
	},
	selectionCircleLarge: {
		position: 'absolute',
		borderRadius: 20,
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
	},
	activityBadge: {
		marginTop: 2,
	},
});
