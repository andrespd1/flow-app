export interface TimeRemaining {
	totalSeconds: number;
	days: number;
	hours: number;
	minutes: number;
	seconds: number;
}

/**
 * Calculate time remaining from now until the target date
 * @param startDateString - ISO 8601 date string (UTC)
 * @returns Time remaining broken down into days, hours, minutes, seconds
 */
export const calculateTimeRemaining = (startDateString: string): TimeRemaining => {
	const startDateUtc = new Date(startDateString);
	const now = new Date();
	const totalMs = startDateUtc.getTime() - now.getTime();

	// If event has already started or passed
	if (totalMs <= 0) {
		return { totalSeconds: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
	}

	const totalSeconds = Math.floor(totalMs / 1000);
	const days = Math.floor(totalSeconds / 86400);
	const hours = Math.floor((totalSeconds % 86400) / 3600);
	const minutes = Math.ceil((totalSeconds % 3600) / 60); // Round UP to show next full minute
	const seconds = totalSeconds % 60;

	return { totalSeconds, days, hours, minutes, seconds };
};

export interface StaticCountdownMessages {
	dayUnit: string;
	daysUnit: string;
	hourUnit: string;
	hoursUnit: string;
	minuteUnit: string;
	minutesUnit: string;
	lessThanMin: string;
	startingNow: string;
}

/**
 * Get static countdown text for event (no live updates)
 * Formats time remaining in human-readable text format
 *
 * @param startDateString - ISO 8601 date string (UTC) for event start
 * @param messages - Localized text for time units and special cases
 * @returns Formatted countdown text string
 *
 * @example
 * // Returns "2 days, 14 hours"
 * getStaticCountdownText("2025-11-02T10:00:00Z", messages)
 *
 * @example
 * // Returns "3 hours, 25 mins"
 * getStaticCountdownText("2025-10-31T13:25:00Z", messages)
 *
 * @example
 * // Returns "Less than 1 min"
 * getStaticCountdownText("2025-10-31T10:00:30Z", messages)
 *
 * @example
 * // Returns "Event starting now!"
 * getStaticCountdownText("2025-10-31T09:59:00Z", messages)
 */
export const getStaticCountdownText = (
	startDateString: string,
	messages: StaticCountdownMessages,
): string => {
	const { days, hours, minutes, totalSeconds } = calculateTimeRemaining(startDateString);

	// Event has started or passed
	if (totalSeconds <= 0) {
		return messages.startingNow;
	}

	// Less than 1 minute remaining
	if (totalSeconds < 60) {
		return messages.lessThanMin;
	}

	// More than 1 day remaining: "X days" or "X days, Y hours" (if hours > 0)
	if (days > 0) {
		const dayText = days === 1 ? messages.dayUnit : messages.daysUnit;
		const daysDisplay = `${days} ${dayText}`;

		if (hours > 0) {
			const hourText = hours === 1 ? messages.hourUnit : messages.hoursUnit;
			return `${daysDisplay}, ${hours} ${hourText}`;
		}

		return daysDisplay;
	}

	// More than 1 hour remaining: "X hours" or "X hours, Y mins" (if minutes > 0)
	if (hours > 0) {
		const hourText = hours === 1 ? messages.hourUnit : messages.hoursUnit;
		const hoursDisplay = `${hours} ${hourText}`;

		if (minutes > 0) {
			const minuteText = minutes === 1 ? messages.minuteUnit : messages.minutesUnit;
			return `${hoursDisplay}, ${minutes} ${minuteText}`;
		}

		return hoursDisplay;
	}

	// Less than 1 hour but more than 1 minute: "X mins"
	const minuteText = minutes === 1 ? messages.minuteUnit : messages.minutesUnit;
	return `${minutes} ${minuteText}`;
};
