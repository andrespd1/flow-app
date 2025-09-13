/**
 * Date utility functions for formatting and manipulating dates
 */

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
		if (isNaN(utcDate.getTime())) {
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
	return !isNaN(date.getTime());
};

/**
 * Converts UTC date string to device local time
 * @param utcDateString - UTC date string
 * @returns Date object in device timezone
 */
export const utcToLocalTime = (utcDateString: string): Date => {
	return new Date(utcDateString);
};