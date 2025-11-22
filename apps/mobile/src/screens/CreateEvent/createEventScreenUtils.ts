import { formatTime } from '@src/utils/dateUtils';

// Format event date range based on rules
export const formatEventDateRange = (startDateUtc: string | null, endDateUtc: string | null): string => {
	if (!startDateUtc || !endDateUtc) return '';

	const start = new Date(startDateUtc);
	const end = new Date(endDateUtc);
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
};

// Format event location
export const formatEventLocation = (
	displayName: string,
	locationDetails: string | null | undefined,
): string => {
	if (locationDetails) {
		return `${displayName}, ${locationDetails}`;
	}

	return displayName;
};
