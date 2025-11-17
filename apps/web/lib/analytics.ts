// Type declarations for Google Analytics gtag
declare global {
	interface Window {
		gtag?: (
			command: 'event',
			eventName: string,
			eventParams?: Record<string, any>
		) => void;
	}
}

/**
 * Track waitlist signup event
 * @param email - User's email (only domain will be tracked for privacy)
 * @param source - Where the signup originated from
 */
export const trackWaitlistSignup = (
	email: string,
	source: string = 'landing_page'
) => {
	if (globalThis.window?.gtag) {
		// Extract domain for privacy - don't send full email to GA
		const emailDomain = email.split('@')[1] || 'unknown';

		globalThis.window.gtag('event', 'waitlist_signup', {
			email_domain: emailDomain,
			source: source,
		});
	}
};

/**
 * Track waitlist error event
 * @param errorType - Type of error that occurred
 * @param source - Where the error originated from
 */
export const trackWaitlistError = (
	errorType: 'validation' | 'network',
	source: string = 'landing_page'
) => {
	if (globalThis.window?.gtag) {
		globalThis.window?.gtag('event', 'waitlist_error', {
			error_type: errorType,
			source: source,
		});
	}
};
