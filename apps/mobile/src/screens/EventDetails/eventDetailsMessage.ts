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

// Options Menu Messages
const optionsMenuMessages = defineMessages({
	editDetails: {
		id: `${scope}.optionsMenu.editDetails`,
		defaultMessage: 'Edit details',
	},
	cancelEvent: {
		id: `${scope}.optionsMenu.cancelEvent`,
		defaultMessage: 'Cancel event',
	},
	leaveEvent: {
		id: `${scope}.optionsMenu.leaveEvent`,
		defaultMessage: 'Leave event',
	},
	deleteParticipation: {
		id: `${scope}.optionsMenu.deleteParticipation`,
		defaultMessage: 'Delete my participation',
	},
	// Cancel Event Confirmation
	cancelEventTitle: {
		id: `${scope}.optionsMenu.cancelEventTitle`,
		defaultMessage: 'Cancel this event?',
	},
	cancelEventDescription: {
		id: `${scope}.optionsMenu.cancelEventDescription`,
		defaultMessage:
			'This will permanently cancel the event for everyone. All guests will be notified immediately.',
	},
	cancelEventAction: {
		id: `${scope}.optionsMenu.cancelEventAction`,
		defaultMessage: 'This action will:',
	},
	cancelEventActionItem1: {
		id: `${scope}.optionsMenu.cancelEventActionItem1`,
		defaultMessage: 'Send cancellation notifications to all {guestsNumber} guests',
	},
	cancelEventActionItem2: {
		id: `${scope}.optionsMenu.cancelEventActionItem2`,
		defaultMessage: "Remove the event from everyone's calendar",
	},
	cancelEventActionItem3: {
		id: `${scope}.optionsMenu.cancelEventActionItem3`,
		defaultMessage: 'Cannot be undone',
	},
	cancelEventNote: {
		id: `${scope}.optionsMenu.cancelEventNote`,
		defaultMessage: 'Consider rescheduling instead if plans just changed.',
	},
	cancelEventButton: {
		id: `${scope}.optionsMenu.cancelEventButton`,
		defaultMessage: 'Cancel event',
	},
	// Leave Event Confirmation
	leaveEventTitle: {
		id: `${scope}.optionsMenu.leaveEventTitle`,
		defaultMessage: 'Leave this event?',
	},
	leaveEventDescription: {
		id: `${scope}.optionsMenu.leaveEventDescription`,
		defaultMessage: 'You will no longer receive updates and your photo missions will be removed.',
	},
	leaveEventButton: {
		id: `${scope}.optionsMenu.leaveEventButton`,
		defaultMessage: 'Leave event',
	},
	// Delete Participation Confirmation
	deleteParticipationTitle: {
		id: `${scope}.optionsMenu.deleteParticipationTitle`,
		defaultMessage: 'Delete your participation?',
	},
	deleteParticipationDescription: {
		id: `${scope}.optionsMenu.deleteParticipationDescription`,
		defaultMessage: 'This will remove:',
	},
	deleteParticipationItem1: {
		id: `${scope}.optionsMenu.deleteParticipationItem1`,
		defaultMessage: 'Your photos from this event',
	},
	deleteParticipationItem2: {
		id: `${scope}.optionsMenu.deleteParticipationItem2`,
		defaultMessage: 'Your name from the guest list',
	},
	deleteParticipationItem3: {
		id: `${scope}.optionsMenu.deleteParticipationItem3`,
		defaultMessage: 'This event from your history',
	},
	deleteParticipationNote: {
		id: `${scope}.optionsMenu.deleteParticipationNote`,
		defaultMessage: 'Other participants will still see the event and their photos. ',
	},
	deleteParticipationNote2: {
		id: `${scope}.optionsMenu.deleteParticipationNote2`,
		defaultMessage: 'This action cannot be undone. ',
	},
	deleteParticipationButton: {
		id: `${scope}.optionsMenu.deleteParticipationButton`,
		defaultMessage: 'Delete my participation',
	},
});

export default {
	tabs: tabsMessages,
	galleryTab: galleryTabMessages,
	detailsTab: detailsTabMessages,
	optionsMenu: optionsMenuMessages,
};
