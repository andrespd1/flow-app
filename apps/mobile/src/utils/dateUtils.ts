/**
 * Date utility functions for formatting and manipulating dates
 */

import { IntlShape } from 'react-intl';

/**
 * Converts a UTC date string to a relative time format
 * Examples: "30s ago", "5m ago", "2h ago", "3d ago", "1w ago", "2mo ago"
 *
 * @param utcDateString - UTC date string from API (ISO format or parseable string)
 * @returns Formatted relative time string
 */
export const formatRelativeTime = (utcDateString: string): string => {
	try {
		// Parse UTC date and get current time in device timezone
		const utcDate = new Date(utcDateString);
		const now = new Date();

		// Validate date
		if (Number.isNaN(utcDate.getTime())) {
			return 'Invalid date';
		}

		// Calculate difference in milliseconds
		const diffMs = now.getTime() - utcDate.getTime();

		// Handle future dates
		if (diffMs < 0) {
			return 'Just now';
		}

		// Convert to different time units
		const diffSecs = Math.floor(diffMs / 1000);
		const diffMins = Math.floor(diffSecs / 60);
		const diffHours = Math.floor(diffMins / 60);
		const diffDays = Math.floor(diffHours / 24);
		const diffWeeks = Math.floor(diffDays / 7);
		const diffMonths = Math.floor(diffDays / 30.44); // Average days per month
		const diffYears = Math.floor(diffDays / 365.25); // Account for leap years

		// Return appropriate format based on time difference
		if (diffSecs < 60) {
			return diffSecs <= 5 ? 'Just now' : `${diffSecs}s ago`;
		} else if (diffMins < 60) {
			return `${diffMins}m ago`;
		} else if (diffHours < 24) {
			return `${diffHours}h ago`;
		} else if (diffDays < 7) {
			return `${diffDays}d ago`;
		} else if (diffWeeks < 4) {
			return `${diffWeeks}w ago`;
		} else if (diffMonths < 12) {
			return `${diffMonths}mo ago`;
		} else {
			return `${diffYears}y ago`;
		}
	} catch (error) {
		console.warn('Error formatting relative time:', error);
		return 'Unknown time';
	}
};

/**
 * Checks if a date string is valid
 * @param dateString - Date string to validate
 * @returns Boolean indicating if date is valid
 */
export const isValidDate = (dateString: string): boolean => {
	const date = new Date(dateString);
	return !Number.isNaN(date.getTime());
};

/**
 * Converts UTC date string to device local time
 * @param utcDateString - UTC date string
 * @returns Date object in device timezone
 */
export const utcToLocalTime = (utcDateString: string): Date => {
	return new Date(utcDateString);
};

/**
 * Date format types for DatePicker component
 */
export type DateFormat = 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY/MM/DD';

/**
 * Detects the user's preferred date format based on device locale
 * @returns DateFormat string based on device locale
 */
export const getDeviceDateFormat = (): DateFormat => {
	try {
		// Create a test date to see how it's formatted in the user's locale
		const testDate = new Date(2023, 11, 25); // December 25, 2023
		const formatter = new Intl.DateTimeFormat(undefined, {
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
		});

		const formatted = formatter.format(testDate);

		// Analyze the formatted string to determine the order
		// Common patterns: 12/25/2023, 25/12/2023, 2023/12/25
		const parts = formatted.split(/[\/\-\.]/);

		if (parts.length === 3) {
			// Find which part contains the year (4 digits)
			const yearIndex = parts.findIndex((part) => part.length === 4);

			if (yearIndex === 0) {
				return 'YYYY/MM/DD'; // Year first
			} else if (yearIndex === 2) {
				// Year last, check if month or day comes first
				// Use the test date: December (12) and day (25)
				const firstPart = Number.parseInt(parts[0]);
				if (firstPart === 12) {
					return 'MM/DD/YYYY'; // Month first (US format)
				} else if (firstPart === 25) {
					return 'DD/MM/YYYY'; // Day first (European format)
				}
			}
		}

		// Fallback to a more reliable method using locale string
		const locale = Intl.DateTimeFormat().resolvedOptions().locale;

		// Common US locales
		if (locale.startsWith('en-US') || locale.startsWith('en-CA')) {
			return 'MM/DD/YYYY';
		}

		// Most other locales use DD/MM/YYYY
		if (
			locale.startsWith('en-GB') ||
			locale.startsWith('en-AU') ||
			locale.startsWith('de') ||
			locale.startsWith('fr') ||
			locale.startsWith('es') ||
			locale.startsWith('it') ||
			locale.startsWith('pt') ||
			locale.startsWith('nl')
		) {
			return 'DD/MM/YYYY';
		}

		// Asian locales often use YYYY/MM/DD
		if (
			locale.startsWith('ja') ||
			locale.startsWith('ko') ||
			locale.startsWith('zh') ||
			locale.startsWith('sv')
		) {
			return 'YYYY/MM/DD';
		}

		// Default fallback
		return 'MM/DD/YYYY';
	} catch (error) {
		console.warn('Error detecting date format, falling back to MM/DD/YYYY:', error);
		return 'MM/DD/YYYY';
	}
};

/**
 * Extracts date segments (month, day, year) from a Date object
 * @param date - Date object to extract segments from
 * @param format - DateFormat to determine the order of segments
 * @returns Array of [segment1, segment2, segment3] strings
 */
export const getDateSegments = (date: Date, format: DateFormat): [string, string, string] => {
	const day = date.getDate().toString().padStart(2, '0');
	const month = (date.getMonth() + 1).toString().padStart(2, '0');
	const year = date.getFullYear().toString();

	switch (format) {
		case 'DD/MM/YYYY':
			return [day, month, year];
		case 'YYYY/MM/DD':
			return [year, month, day];
		case 'MM/DD/YYYY':
		default:
			return [month, day, year];
	}
};

/**
 * Gets placeholder segments based on date format
 * @param format - DateFormat to get placeholders for
 * @returns Array of [placeholder1, placeholder2, placeholder3] strings
 */
export const getPlaceholderSegments = (format: DateFormat): [string, string, string] => {
	switch (format) {
		case 'DD/MM/YYYY':
			return ['DD', 'MM', 'YYYY'];
		case 'YYYY/MM/DD':
			return ['YYYY', 'MM', 'DD'];
		case 'MM/DD/YYYY':
		default:
			return ['MM', 'DD', 'YYYY'];
	}
};

/**
 * Detects if the device uses 24-hour time format
 * @returns Boolean indicating if device uses 24-hour format
 */
export const getDeviceTimeFormat = (): boolean => {
	try {
		// Create a test time to see how it's formatted
		const testDate = new Date(2023, 11, 25, 14, 30); // 2:30 PM
		const formatter = new Intl.DateTimeFormat(undefined, {
			hour: 'numeric',
			minute: '2-digit',
		});

		const formatted = formatter.format(testDate);

		// If it contains 'PM' or 'AM', it's 12-hour format
		// If it shows '14' (24-hour), it's 24-hour format
		return formatted.includes('14') || (!formatted.includes('PM') && !formatted.includes('AM'));
	} catch (error) {
		console.warn('Error detecting time format, defaulting to 24-hour:', error);
		return true; // Default to 24-hour format
	}
};

/**
 * Formats time from a Date object based on device locale
 * @param date - Date object to format time from
 * @returns Formatted time string (e.g., "14:30" or "2:30 PM")
 */
export const formatTime = (date: Date): string => {
	try {
		const is24Hour = getDeviceTimeFormat();

		if (is24Hour) {
			// 24-hour format: "14:30"
			const hours = date.getHours().toString().padStart(2, '0');
			const minutes = date.getMinutes().toString().padStart(2, '0');
			return `${hours}:${minutes}`;
		} else {
			// 12-hour format with AM/PM: "2:30 PM"
			const formatter = new Intl.DateTimeFormat(undefined, {
				hour: 'numeric',
				minute: '2-digit',
			});
			return formatter.format(date);
		}
	} catch (error) {
		console.warn('Error formatting time, using fallback:', error);
		// Fallback to 24-hour format
		const hours = date.getHours().toString().padStart(2, '0');
		const minutes = date.getMinutes().toString().padStart(2, '0');
		return `${hours}:${minutes}`;
	}
};

/**
 * Gets time placeholder based on device time format
 * @returns Time placeholder string ("HH:MM")
 */
export const getTimePlaceholder = (): string => {
	return 'HH:MM';
};

/**
 * Gets the current date/time in device timezone rounded up to the next hour o'clock
 * @param offsetHours - DateFormat to get placeholders for
 * @returns Date object representing the next hour in device timezone
 * @example
 * // If current time is 2025-09-19 22:30:45
 * const nextHour = getNextHourInDeviceTimezone();
 * // Returns: 2025-09-19 23:00:00 in device timezone
 */
export const getNextHourInDeviceTimezone = (offsetHours: number = 1): Date => {
	try {
		// Get current time in device timezone
		const now = new Date();

		// Create new date for next hour
		const nextHour = new Date(now);

		// Add 1 hour and set minutes/seconds/milliseconds to 0
		nextHour.setHours(now.getHours() + offsetHours, 0, 0, 0);

		return nextHour;
	} catch (error) {
		console.warn('Error creating next hour date, falling back to current time + 1 hour:', error);
		// Fallback: current time + 1 hour without rounding
		const fallback = new Date();
		fallback.setTime(fallback.getTime() + 60 * 60 * 1000); // Add 1 hour in milliseconds
		return fallback;
	}
};

/**
 * Formats event date and time range with locale support
 * Handles both same-day and multi-day events
 *
 * Same day: "Wed, Oct 8, 20:00 - 23:59"
 * Different days: "Oct 8, 20:00 - Oct 9, 21:00"
 *
 * @param startDateString - ISO date string for event start
 * @param endDateString - ISO date string for event end
 * @param intl - react-intl IntlShape for localized formatting
 * @returns Formatted date-time range string
 */
export const formatEventDateTimeRange = (
	startDateString: string,
	endDateString: string,
	intl: any, // IntlShape from react-intl
): string => {
	try {
		const startDateUtc = new Date(startDateString);
		const endDateUtc = new Date(endDateString);

		// Validate dates
		if (Number.isNaN(startDateUtc.getTime()) || Number.isNaN(endDateUtc.getTime())) {
			return 'Invalid date';
		}

		// Check if dates are on the same day
		const sameDay =
			startDateUtc.getDate() === endDateUtc.getDate() &&
			startDateUtc.getMonth() === endDateUtc.getMonth() &&
			startDateUtc.getFullYear() === endDateUtc.getFullYear();

		// Format times
		const startTime = formatTime(startDateUtc);
		const endTime = formatTime(endDateUtc);

		if (sameDay) {
			// Format: "Wed, Oct 8, 20:00 - 23:59"
			const weekday = intl.formatDate(startDateUtc, { weekday: 'short' });
			const month = intl.formatDate(startDateUtc, { month: 'short' });
			const day = startDateUtc.getDate();

			return `${weekday}, ${month} ${day}, ${startTime} - ${endTime}`;
		} else {
			// Format: "Oct 8, 20:00 - Oct 9, 21:00"
			const startMonth = intl.formatDate(startDateUtc, { month: 'short' });
			const startDay = startDateUtc.getDate();
			const endMonth = intl.formatDate(endDateUtc, { month: 'short' });
			const endDay = endDateUtc.getDate();

			return `${startMonth} ${startDay}, ${startTime} - ${endMonth} ${endDay}, ${endTime}`;
		}
	} catch (error) {
		console.warn('Error formatting event date-time range:', error);
		return 'Date unavailable';
	}
};

/**
 * Formats date for weather display with full month name
 * Format: "October 8, 2025"
 *
 * @param dateString - ISO date string
 * @param intl - react-intl IntlShape for localized formatting
 * @returns Formatted date string with full month name
 */
export const formatWeatherDate = (dateString: string, intl: any): string => {
	try {
		const date = new Date(dateString);

		// Validate date
		if (Number.isNaN(date.getTime())) {
			return 'Invalid date';
		}

		// Format: "October 8, 2025"
		return intl.formatDate(date, {
			month: 'long',
			day: 'numeric',
			year: 'numeric',
		});
	} catch (error) {
		console.warn('Error formatting weather date:', error);
		return 'Date unavailable';
	}
};

/**
 * Calculates elapsed time from a start date to now
 * Format: "Xh Ym" (e.g., "2h 15m", "45m", "3h 0m")
 *
 * @param startDateUtc - ISO date string for when event started
 * @returns Formatted elapsed time string
 */
export const calculateElapsedTime = (startDateUtc: string): string => {
	try {
		const startDate = new Date(startDateUtc);
		const now = new Date();

		// Validate date
		if (Number.isNaN(startDate.getTime())) {
			return '0m';
		}

		// Calculate difference in milliseconds
		const diffMs = now.getTime() - startDate.getTime();

		// Handle future dates or negative values
		if (diffMs < 0) {
			return '0m';
		}

		// Convert to minutes and hours
		const totalMinutes = Math.floor(diffMs / (1000 * 60));
		const hours = Math.floor(totalMinutes / 60);
		const minutes = totalMinutes % 60;

		// Format based on duration
		if (hours === 0) {
			return `${minutes}m`;
		} else {
			return `${hours}h ${minutes}m`;
		}
	} catch (error) {
		console.warn('Error calculating elapsed time:', error);
		return '0m';
	}
};

/**
 * Formats a date/time intelligently based on whether it's today or not
 * If same day as today: shows only time (e.g., "14:30" or "2:30 PM")
 * If different day: shows short date with time (e.g., "Dec 3, 14:30" or "Oct 10, 2:30 PM")
 *
 * @param dateString - ISO date string to format
 * @param intl - react-intl IntlShape for localized formatting
 * @returns Formatted date-time string
 */
export const formatSmartDateTime = (dateString: string, intl: IntlShape): string => {
	try {
		const date = new Date(dateString);
		const now = new Date();

		// Validate date
		if (Number.isNaN(date.getTime())) {
			return 'Invalid date';
		}

		// Check if same day
		const isSameDay =
			date.getDate() === now.getDate() &&
			date.getMonth() === now.getMonth() &&
			date.getFullYear() === now.getFullYear();

		const timeStr = formatTime(date);

		if (isSameDay) {
			// Same day: show only time
			return timeStr;
		} else {
			// Different day: show "MMM D, HH:MM"
			const month = intl.formatDate(date, { month: 'short' });
			const day = date.getDate();
			return `${month} ${day}, ${timeStr}`;
		}
	} catch (error) {
		console.warn('Error formatting smart date-time:', error);
		return 'Date unavailable';
	}
};
