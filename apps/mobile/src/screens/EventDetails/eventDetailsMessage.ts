export const scope = 'flow.eventDetails';
import { defineMessages } from 'react-intl';

// Tab Labels
const tabsMessages = defineMessages({
	galleryLabel: {
		id: `${scope}.tabs.galleryLabel`,
		defaultMessage: 'Gallery',
	},
	detailsLabel: {
		id: `${scope}.tabs.detailsLabel`,
		defaultMessage: 'Details',
	},
	guestsLabel: {
		id: `${scope}.tabs.guestsLabel`,
		defaultMessage: 'Guests',
	},
});

// Gallery Tab Messages
const galleryTabMessages = defineMessages({
	photosComingSoon: {
		id: `${scope}.galleryTab.photosComingSoon`,
		defaultMessage: 'Photos coming soon!',
	},
	eventStartsIn: {
		id: `${scope}.galleryTab.eventStartsIn`,
		defaultMessage: 'Event starts in:',
	},
	photosWillAppear: {
		id: `${scope}.galleryTab.photosWillAppear`,
		defaultMessage: 'Photos will appear here when the event begins',
	},
	locationNotAvailable: {
		id: `${scope}.galleryTab.locationNotAvailable`,
		defaultMessage: 'Location not available',
	},
	peopleReadyCountZero: {
		id: `${scope}.galleryTab.peopleReadyCountZero`,
		defaultMessage: 'No confirmations yet - invite your friends!',
	},
	peopleReadyCountSingular: {
		id: `${scope}.galleryTab.peopleReadyCountSingular`,
		defaultMessage: '1 person is ready to capture moments',
	},
	peopleReadyCountPlural: {
		id: `${scope}.galleryTab.peopleReadyCountPlural`,
		defaultMessage: '{count} people are ready to capture moments',
	},
	seeAllDetailsBtn: {
		id: `${scope}.galleryTab.seeAllDetailsBtn`,
		defaultMessage: 'See all details',
	},
	invitePeopleBtn: {
		id: `${scope}.galleryTab.invitePeopleBtn`,
		defaultMessage: 'Invite people',
	},
	dayUnit: {
		id: `${scope}.galleryTab.dayUnit`,
		defaultMessage: 'day',
	},
	daysUnit: {
		id: `${scope}.galleryTab.daysUnit`,
		defaultMessage: 'days',
	},
	hourUnit: {
		id: `${scope}.galleryTab.hourUnit`,
		defaultMessage: 'hour',
	},
	hoursUnit: {
		id: `${scope}.galleryTab.hoursUnit`,
		defaultMessage: 'hours',
	},
	minuteUnit: {
		id: `${scope}.galleryTab.minuteUnit`,
		defaultMessage: 'min',
	},
	minutesUnit: {
		id: `${scope}.galleryTab.minutesUnit`,
		defaultMessage: 'mins',
	},
	lessThanMin: {
		id: `${scope}.galleryTab.lessThanMin`,
		defaultMessage: 'Less than 1 min',
	},
	startingNow: {
		id: `${scope}.galleryTab.startingNow`,
		defaultMessage: 'Event starting now!',
	},
});

// Details Tab Messages
const detailsTabMessages = defineMessages({
	dateTime: {
		id: `${scope}.detailsTab.dateTime`,
		defaultMessage: 'Date & Time',
	},
	location: {
		id: `${scope}.detailsTab.location`,
		defaultMessage: 'Location',
	},
	weather: {
		id: `${scope}.detailsTab.weather`,
		defaultMessage: 'Weather',
	},
	hostedBy: {
		id: `${scope}.detailsTab.hostedBy`,
		defaultMessage: 'Hosted by',
	},
	highTemp: {
		id: `${scope}.detailsTab.highTemp`,
		defaultMessage: 'H:',
	},
	lowTemp: {
		id: `${scope}.detailsTab.lowTemp`,
		defaultMessage: 'L:',
	},
});

export default {
	tabs: tabsMessages,
	galleryTab: galleryTabMessages,
	detailsTab: detailsTabMessages,
};
