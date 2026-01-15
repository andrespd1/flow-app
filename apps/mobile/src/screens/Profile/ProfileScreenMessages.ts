import { defineMessages } from 'react-intl';

const SCOPE = 'flow.screens.Profile';
export const ProfileScreenMessages = defineMessages({
	title: {
		id: `${SCOPE}.title`,
		defaultMessage: 'Profile',
	},
	nextEventOn: {
		id: `${SCOPE}.nextEventOn`,
		defaultMessage: 'Next event on {date}',
	},
	noUpcomingEvents: {
		id: `${SCOPE}.noUpcomingEvents`,
		defaultMessage: 'No upcoming events',
	},
	myActivity: {
		id: `${SCOPE}.myActivity`,
		defaultMessage: 'My activity',
	},
	eventsCount: {
		id: `${SCOPE}.eventsCount`,
		defaultMessage: '{count, plural, =0 {No events} one {# event} other {# events}}',
	},
	photos: {
		id: `${SCOPE}.photos`,
		defaultMessage: '{count, plural, =0 {No photos} one {# photo} other {# photos}}',
	},
	people: {
		id: `${SCOPE}.people`,
		defaultMessage: '{count, plural, =0 {No people} one {# person} other {# people}}',
	},
	loading: {
		id: `${SCOPE}.loading`,
		defaultMessage: 'Loading profile...',
	},
	errorLoadingProfile: {
		id: `${SCOPE}.errorLoadingProfile`,
		defaultMessage: 'Failed to load profile',
	},
	retry: {
		id: `${SCOPE}.retry`,
		defaultMessage: 'Retry',
	},
});
