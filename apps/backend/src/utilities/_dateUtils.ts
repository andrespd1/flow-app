import { DateTime } from 'luxon';

/**
 * Date utility functions for handling UTC dates and timezone-aware dates
 */

/**
 * Get current UTC DateTime as JavaScript Date object for database storage
 * Use this for all UTC fields (fields ending with 'Utc')
 */
export const getUtcNow = (): Date => {
	return DateTime.utc().toJSDate();
};

/**
 * Get current UTC DateTime as Luxon DateTime object
 * Useful for date manipulations before converting to JS Date
 */
export const getUtcDateTime = (): DateTime => {
	return DateTime.utc();
};

/**
 * Convert a timezone-aware date to UTC for database storage
 * @param dateTime - The date/time in local timezone
 * @param timezone - IANA timezone identifier (e.g., "America/Bogota")
 */
export const convertToUtc = (dateTime: DateTime, timezone: string): Date => {
	return dateTime.setZone(timezone).toUTC().toJSDate();
};

/**
 * Parse a date string and convert to UTC
 * @param dateString - ISO 8601 date string
 * @param timezone - IANA timezone identifier (optional, defaults to UTC)
 */
export const parseToUtc = (dateString: string, timezone?: string): Date => {
	const dt = DateTime.fromISO(dateString);
	if (timezone) {
		return dt.setZone(timezone).toUTC().toJSDate();
	}
	return dt.toUTC().toJSDate();
};

/**
 * Create a DateTime in a specific timezone for non-UTC fields
 * @param dateString - ISO 8601 date string
 * @param timezone - IANA timezone identifier
 */
export const createInTimezone = (dateString: string, timezone: string): Date => {
	return DateTime.fromISO(dateString, { zone: timezone }).toJSDate();
};

/**
 * Get current time in a specific timezone (for non-UTC fields)
 * @param timezone - IANA timezone identifier
 */
export const getNowInTimezone = (timezone: string): Date => {
	return DateTime.now().setZone(timezone).toJSDate();
};

/**
 * Validate if a timezone is valid IANA timezone
 * @param timezone - IANA timezone identifier to validate
 */
export const isValidTimezone = (timezone: string): boolean => {
	try {
		DateTime.now().setZone(timezone);
		return true;
	} catch {
		return false;
	}
};

/**
 * Get time period from date (morning, afternoon, evening, night)
 */
export const getTimePeriodFromDate = (startDateUtc: Date, timezone: string): string => {
	const dt = DateTime.fromJSDate(startDateUtc, { zone: timezone });
	const hour = dt.hour;

	if (hour >= 5 && hour < 12) {
		return 'morning';
	} else if (hour >= 12 && hour < 17) {
		return 'afternoon';
	} else if (hour >= 17 && hour < 21) {
		return 'evening';
	} else {
		return 'night';
	}
};

/**
 * Get day of week from date (monday, tuesday, etc.)
 */
export const getDayOfWeek = (startDateUtc: Date, timezone: string): string => {
	const dt = DateTime.fromJSDate(startDateUtc, { zone: timezone });
	return (dt.weekdayLong ?? 'monday').toLowerCase();
};
