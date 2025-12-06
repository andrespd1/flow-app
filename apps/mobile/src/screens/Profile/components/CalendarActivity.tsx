import { useState, useMemo, useCallback, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, Pressable } from 'react-native';
import { Stack, Text, Icon } from '@src/components/base';
import Button from '@src/components/Button';
import { useTheme } from '@src/theme';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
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
	userId: string;
}

interface DayInfo {
	date: Date;
	isCurrentMonth: boolean;
	isToday: boolean;
	isPast: boolean;
	eventCount: number;
}

const DAYS_OF_WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function CalendarActivity({ userId }: CalendarActivityProps) {
	const { theme } = useTheme();
	const [currentMonth, setCurrentMonth] = useState(new Date());
	const [selectedDate, setSelectedDate] = useState<Date | null>(null);
	const [loading, setLoading] = useState(true);
	const [eventsByDate, setEventsByDate] = useState<{ [date: string]: { count: number; eventIds: string[] } }>(
		{},
	);
	const [totalEventsCount, setTotalEventsCount] = useState(0);

	// Fetch monthly summary whenever month changes
	const fetchMonthlySummary = useCallback(async () => {
		try {
			setLoading(true);
			const month = currentMonth.getMonth() + 1; // getMonth() returns 0-11
			const year = currentMonth.getFullYear();

			console.log('Fetching monthly summary:', { userId, month, year });

			const response = await eventsService.getMonthlySummary(userId, month, year);

			console.log('Monthly summary response:', response);

			if (response.success && response.eventsByDate) {
				setEventsByDate(response.eventsByDate);
				setTotalEventsCount(response.totalEventsCount || 0);
				console.log('Set events by date:', response.eventsByDate);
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

	if (loading) {
		return (
			<Stack spacing={{ padding: 'lg' }} align="center" justify="center" style={{ minHeight: 300 }}>
				<ActivityIndicator size="large" color={theme.colors.primary} />
			</Stack>
		);
	}

	return (
		<Stack gap="md" align="center">
			{/* Calendar Grid */}
			<View style={[styles.calendar, { backgroundColor: theme.colors.calendarActivity.background }]}>
				{/* Navigation Arrows - Positioned Absolutely */}
				<View style={styles.leftArrow}>
					<Button
						onPress={handlePreviousMonth}
						variant="secondary"
						size="small"
						icon={{ name: 'chevron-back' }}
					/>
				</View>

				<View style={styles.rightArrow}>
					<Button
						onPress={handleNextMonth}
						variant="secondary"
						size="small"
						icon={{ name: 'chevron-forward' }}
					/>
				</View>

				{/* Calendar Header - Month and Event Count */}
				<Stack direction="horizontal" align="center" justify="center" gap="sm" spacing={{ paddingBottom: 'md' }}>
					<MaskedView
						maskElement={
							<Text size="md" weight="semibold">
								{format(currentMonth, 'MMMM yyyy')}
							</Text>
						}
					>
						<LinearGradient colors={theme.colors.calendarActivity.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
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
						<LinearGradient colors={theme.colors.calendarActivity.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
							<Text size="md" weight="semibold" style={{ opacity: 0 }}>
								•
							</Text>
						</LinearGradient>
					</MaskedView>
					<MaskedView
						maskElement={
							<Text size="md" weight="semibold">
								{totalEventsCount} {totalEventsCount === 1 ? 'event' : 'events'}
							</Text>
						}
					>
						<LinearGradient colors={theme.colors.calendarActivity.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
							<Text size="md" weight="semibold" style={{ opacity: 0 }}>
								{totalEventsCount} {totalEventsCount === 1 ? 'event' : 'events'}
							</Text>
						</LinearGradient>
					</MaskedView>
				</Stack>

				{/* Days of Week Header */}
				<View style={styles.weekDaysRow}>
					{DAYS_OF_WEEK.map((day, index) => (
						<View key={`weekday-${index}`} style={styles.weekDayCell}>
							<Text size="sm" weight="semibold" style={{ color: theme.colors.calendarActivity.weekDayText }}>
								{day}
							</Text>
						</View>
					))}
				</View>

				{/* Calendar Days */}
				<View style={styles.daysGrid}>
					{calendarDays.map((day, index) => {
						const isSelected = selectedDate && isSameDay(day.date, selectedDate);

						return (
							<Pressable
								key={`day-${index}`}
								style={styles.dayCell}
								onPress={() => handleDayPress(day)}
								disabled={!day.isCurrentMonth}
							>
								<View
									style={[
										styles.dayContent,
										isSelected && {
											backgroundColor: theme.colors.primary,
											borderRadius: 20,
										},
									]}
								>
									<Text
										size="base"
										weight="regular"
										style={{
											color: isSelected
												? theme.colors.calendarActivity.textOnSelected
												: day.isCurrentMonth
													? day.isToday
														? theme.colors.primary
														: theme.colors.calendarActivity.dayTextCurrentMonth
													: theme.colors.calendarActivity.dayTextOtherMonth,
											opacity: day.isCurrentMonth ? 1 : 0.3,
											textDecorationLine: day.isToday && !isSelected ? 'underline' : 'none',
											textDecorationColor: theme.colors.primary,
										}}
									>
										{format(day.date, 'd')}
									</Text>

									{/* Activity Indicator - Always present but invisible when no events */}
									<Stack
										direction="horizontal"
										align="center"
										gap="xxs"
										style={{
											...styles.activityBadge,
											opacity: day.isCurrentMonth && day.eventCount > 0 ? 1 : 0,
										}}
									>
										{isSelected || day.isPast ? (
											<>
												<Icon
													name="flame"
													library="ionicons"
													size="sm"
													color={isSelected ? theme.colors.calendarActivity.textOnSelected : theme.colors.success}
												/>
												{day.eventCount > 1 && (
													<Text
														size="sm"
														weight="bold"
														style={{
															color: isSelected ? theme.colors.calendarActivity.textOnSelected : theme.colors.success,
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
														<Icon name="flame" library="ionicons" size="sm" color={theme.colors.calendarActivity.textOnSelected} />
													}
												>
													<LinearGradient
														colors={theme.colors.calendarActivity.gradient}
														start={{ x: 0, y: 0 }}
														end={{ x: 1, y: 0 }}
													>
														<Icon
															name="flame"
															library="ionicons"
															size="sm"
															color="transparent"
														/>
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
								</View>
							</Pressable>
						);
					})}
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
	},
	activityBadge: {
		marginTop: 2,
	},
});
