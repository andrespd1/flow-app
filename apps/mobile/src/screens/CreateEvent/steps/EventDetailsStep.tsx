import { Icon, LoadingDots, Stack, Text, TextArea } from '@src/components';
import { Controller, useFormContext } from 'react-hook-form';
import messages from '../createEventScreenMessages';
import { FormattedMessage, useIntl } from 'react-intl';
import { useTheme } from '@src/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { View, Pressable } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { eventsService } from '@src/services/eventsService';
import { formatTime } from '@src/utils/dateUtils';
import { useCreateEvent } from '@src/hooks/useCreateEvent';

const EventDetailsStep = () => {
	const [eventType, setEventType] = useState<string | null>(null);
	const [isClassifying, setIsClassifying] = useState(false);

	const intl = useIntl();
	const { control, watch } = useFormContext();
	const { theme } = useTheme();
	const { goToStep } = useCreateEvent();
	const { title, description, startDate, endDate, locationName, locationDetails } = watch();

	const editButton = useCallback(
		(onPress: () => void) => (
			<Pressable onPress={onPress}>
				<Icon name="pencil" size={10} circle={{ size: 'md', color: theme.colors.createEvent.eventCardEdit }} />
			</Pressable>
		),
		[theme],
	);

	useEffect(() => {
		if (!title || !startDate) {
			setEventType(null);
			return;
		}

		// Debounce the API call
		const timeoutId = setTimeout(async () => {
			try {
				setIsClassifying(true);
				const response = await eventsService.classifyEvent(title, startDate, description);
				if (response.success && response.eventType) {
					setEventType(response.eventType);
				}
			} catch (error) {
				console.error('Error classifying event:', error);
				// Set a default event type on error
				setEventType('social');
			} finally {
				setIsClassifying(false);
			}
		}, 500);

		return () => clearTimeout(timeoutId);
	}, [title, description, startDate]);

	// Format event date range based on rules
	const formatEventDateRange = useCallback((): string => {
		const start = new Date(startDate);
		const end = new Date(endDate);
		const now = new Date();

		// Get formatted components
		const startDay = start.getDate();
		const startMonth = start.toLocaleString('default', { month: 'short' });
		const startYear = start.getFullYear();
		const startTime = formatTime(start);

		const endDay = end.getDate();
		const endMonth = end.toLocaleString('default', { month: 'short' });
		const endYear = end.getFullYear();
		const endTime = formatTime(end);

		const currentYear = now.getFullYear();

		// Check if same day
		const isSameDay =
			start.getDate() === end.getDate() &&
			start.getMonth() === end.getMonth() &&
			start.getFullYear() === end.getFullYear();

		// Rule 1: Same day
		if (isSameDay) {
			// If different year from current, include year
			if (startYear !== currentYear) {
				return `${startDay} ${startMonth} ${startYear} ${startTime} - ${endTime}`;
			}
			return `${startDay} ${startMonth} ${startTime} - ${endTime}`;
		}

		// Rule 2: Different days
		// If start year is different from current year, include year in start date
		if (startYear !== currentYear) {
			return `${startDay} ${startMonth} ${startYear} ${startTime} - ${endDay} ${endMonth} ${endYear} ${endTime}`;
		}

		return `${startDay} ${startMonth} ${startTime} - ${endDay} ${endMonth} ${endTime}`;
	}, [startDate, endDate]);

	// Format event location
	const formatEventLocation = (): string => {
		if (locationDetails) {
			return `${locationName}, ${locationDetails}`;
		}

		return locationName;
	};

	return (
		<>
			<Text size="3xl" style={{ color: theme.colors.textOnBackground, marginBottom: 24 }} weight="semibold">
				<FormattedMessage {...messages.eventDetailsStep.description} />
			</Text>
			<Stack gap="2xl">
				<Controller
					control={control}
					name="description"
					render={({ field: { onChange, value } }) => (
						<TextArea
							label={intl.formatMessage(messages.eventDetailsStep.descriptionLabel)}
							placeholder={intl.formatMessage(messages.eventDetailsStep.descriptionPlaceholder)}
							value={value}
							onChangeText={onChange}
							showDoneButton
						/>
					)}
				/>
				<Stack>
					<Text size="3xl" style={{ color: theme.colors.textTertiary, marginBottom: 24 }} weight="semibold">
						<FormattedMessage {...messages.eventDetailsStep.previewDescription} />
					</Text>
					<LinearGradient
						colors={theme.colors.createEvent.eventCardGradient}
						style={{
							borderRadius: 12,
							padding: 12,
							justifyContent: 'center',
							gap: 6,
							marginRight: 12,
						}}
						start={{ x: 1, y: 0 }}
						end={{ x: 0, y: 1 }}
					>
						<Stack align="start" gap="lg">
							{(isClassifying || eventType) && (
								<View
									style={{
										paddingVertical: 6,
										paddingHorizontal: 8,
										backgroundColor: theme.colors.eventsCarousel.typeBadgeBg,
										borderRadius: 12,
									}}
								>
									{isClassifying ? (
										<LoadingDots size={4} />
									) : (
										<Text weight="bold" size="sm">
											{eventType?.toUpperCase()}
										</Text>
									)}
								</View>
							)}
							<Stack gap="xs" direction="horizontal" align="center">
								<Text size="4xl" weight="semibold" numberOfLines={1}>
									{title}
								</Text>
								{editButton(() => goToStep(0))}
							</Stack>
							<Stack direction="horizontal" gap="xs" align="center">
								<Icon size="sm" name="time-outline" />
								<Text size="md" weight="bold">
									{formatEventDateRange()}
								</Text>
								{editButton(() => goToStep(1))}
							</Stack>
							<Stack direction="horizontal" gap="xs" align="center">
								<Icon size="sm" name="pin-outline" />
								<Text size="md" weight="bold">
									{formatEventLocation()}
								</Text>
								{editButton(() => goToStep(2))}
							</Stack>
						</Stack>
					</LinearGradient>
				</Stack>
			</Stack>
		</>
	);
};
export default EventDetailsStep;
