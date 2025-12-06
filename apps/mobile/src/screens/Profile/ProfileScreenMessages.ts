import { defineMessages } from 'react-intl';

export const ProfileScreenMessages = defineMessages({
	title: {
		id: 'profile.title',
		defaultMessage: 'Profile',
	},
	nextEventOn: {
		id: 'profile.nextEventOn',
		defaultMessage: 'Next event on {date}',
	},
	noUpcomingEvents: {
		id: 'profile.noUpcomingEvents',
		defaultMessage: 'No upcoming events',
	},
	myActivity: {
		id: 'profile.myActivity',
		defaultMessage: 'My activity',
	},
	eventsCount: {
		id: 'profile.eventsCount',
		defaultMessage: '{count, plural, =0 {No events} one {# event} other {# events}}',
	},
	photos: {
		id: 'profile.photos',
		defaultMessage: '{count, plural, =0 {No photos} one {# photo} other {# photos}}',
	},
	people: {
		id: 'profile.people',
		defaultMessage: '{count, plural, =0 {No people} one {# person} other {# people}}',
	},
	loading: {
		id: 'profile.loading',
		defaultMessage: 'Loading profile...',
	},
	errorLoadingProfile: {
		id: 'profile.errorLoadingProfile',
		defaultMessage: 'Failed to load profile',
	},
	retry: {
		id: 'profile.retry',
		defaultMessage: 'Retry',
	},
});
