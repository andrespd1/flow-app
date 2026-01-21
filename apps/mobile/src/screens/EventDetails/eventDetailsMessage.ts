import { defineMessages } from 'react-intl';

const SCOPE = 'flow.screens.EventDetails';

// Tab Labels
const tabsMessages = defineMessages({
	galleryLabel: {
		id: `${SCOPE}.tabs.galleryLabel`,
		defaultMessage: 'Gallery',
	},
	detailsLabel: {
		id: `${SCOPE}.tabs.detailsLabel`,
		defaultMessage: 'Details',
	},
	guestsLabel: {
		id: `${SCOPE}.tabs.guestsLabel`,
		defaultMessage: 'Guests',
	},
});

// Gallery Tab Messages
const galleryTabMessages = defineMessages({
	photosComingSoon: {
		id: `${SCOPE}.galleryTab.photosComingSoon`,
		defaultMessage: 'Photos coming soon!',
	},
	eventStartsIn: {
		id: `${SCOPE}.galleryTab.eventStartsIn`,
		defaultMessage: 'Event starts in:',
	},
	photosWillAppear: {
		id: `${SCOPE}.galleryTab.photosWillAppear`,
		defaultMessage: 'Photos will appear here when the event begins',
	},
	locationNotAvailable: {
		id: `${SCOPE}.galleryTab.locationNotAvailable`,
		defaultMessage: 'Location not available',
	},
	peopleReadyCountZero: {
		id: `${SCOPE}.galleryTab.peopleReadyCountZero`,
		defaultMessage: 'No confirmations yet - invite your friends!',
	},
	peopleReadyCountSingular: {
		id: `${SCOPE}.galleryTab.peopleReadyCountSingular`,
		defaultMessage: '1 person is ready to capture moments',
	},
	peopleReadyCountPlural: {
		id: `${SCOPE}.galleryTab.peopleReadyCountPlural`,
		defaultMessage: '{count} people are ready to capture moments',
	},
	seeAllDetailsBtn: {
		id: `${SCOPE}.galleryTab.seeAllDetailsBtn`,
		defaultMessage: 'See all details',
	},
	invitePeopleBtn: {
		id: `${SCOPE}.galleryTab.invitePeopleBtn`,
		defaultMessage: 'Invite people',
	},
	dayUnit: {
		id: `${SCOPE}.galleryTab.dayUnit`,
		defaultMessage: 'day',
	},
	daysUnit: {
		id: `${SCOPE}.galleryTab.daysUnit`,
		defaultMessage: 'days',
	},
	hourUnit: {
		id: `${SCOPE}.galleryTab.hourUnit`,
		defaultMessage: 'hour',
	},
	hoursUnit: {
		id: `${SCOPE}.galleryTab.hoursUnit`,
		defaultMessage: 'hours',
	},
	minuteUnit: {
		id: `${SCOPE}.galleryTab.minuteUnit`,
		defaultMessage: 'min',
	},
	minutesUnit: {
		id: `${SCOPE}.galleryTab.minutesUnit`,
		defaultMessage: 'mins',
	},
	lessThanMin: {
		id: `${SCOPE}.galleryTab.lessThanMin`,
		defaultMessage: 'Less than 1 min',
	},
	startingNow: {
		id: `${SCOPE}.galleryTab.startingNow`,
		defaultMessage: 'Event starting now!',
	},
});

// Details Tab Messages
const detailsTabMessages = defineMessages({
	dateTime: {
		id: `${SCOPE}.detailsTab.dateTime`,
		defaultMessage: 'Date & Time',
	},
	location: {
		id: `${SCOPE}.detailsTab.location`,
		defaultMessage: 'Location',
	},
	weather: {
		id: `${SCOPE}.detailsTab.weather`,
		defaultMessage: 'Weather',
	},
	hostedBy: {
		id: `${SCOPE}.detailsTab.hostedBy`,
		defaultMessage: 'Hosted by',
	},
	highTemp: {
		id: `${SCOPE}.detailsTab.highTemp`,
		defaultMessage: 'H:',
	},
	lowTemp: {
		id: `${SCOPE}.detailsTab.lowTemp`,
		defaultMessage: 'L:',
	},
});

// Guests Tab Messages
const guestsTabMessages = defineMessages({
	guestsCount: {
		id: `${SCOPE}.guestsTab.guestsCount`,
		defaultMessage: 'Guests({count})',
	},
	invitePeople: {
		id: `${SCOPE}.guestsTab.invitePeople`,
		defaultMessage: 'Invite People',
	},
	searchPlaceholder: {
		id: `${SCOPE}.guestsTab.searchPlaceholder`,
		defaultMessage: 'Search guests by name...',
	},
	filterAll: {
		id: `${SCOPE}.guestsTab.filterAll`,
		defaultMessage: 'All',
	},
	filterGoing: {
		id: `${SCOPE}.guestsTab.filterGoing`,
		defaultMessage: 'Going',
	},
	filterPending: {
		id: `${SCOPE}.guestsTab.filterPending`,
		defaultMessage: 'Pending',
	},
	filterDeclined: {
		id: `${SCOPE}.guestsTab.filterDeclined`,
		defaultMessage: 'Declined',
	},
	errorTitle: {
		id: `${SCOPE}.guestsTab.errorTitle`,
		defaultMessage: 'Error',
	},
	eventIdNotFound: {
		id: `${SCOPE}.guestsTab.eventIdNotFound`,
		defaultMessage: 'Event ID not found',
	},
	successTitle: {
		id: `${SCOPE}.guestsTab.successTitle`,
		defaultMessage: 'Success',
	},
	invitedPerson: {
		id: `${SCOPE}.guestsTab.invitedPerson`,
		defaultMessage: 'Invited {count} person!',
	},
	invitedPeople: {
		id: `${SCOPE}.guestsTab.invitedPeople`,
		defaultMessage: 'Invited {count} people!',
	},
	partialSuccessTitle: {
		id: `${SCOPE}.guestsTab.partialSuccessTitle`,
		defaultMessage: 'Partial Success',
	},
	partialSuccessMessage: {
		id: `${SCOPE}.guestsTab.partialSuccessMessage`,
		defaultMessage: 'Invited {successful}. {failed} failed.',
	},
	invitationsFailed: {
		id: `${SCOPE}.guestsTab.invitationsFailed`,
		defaultMessage: 'Failed to send invitations',
	},
	unexpectedError: {
		id: `${SCOPE}.guestsTab.unexpectedError`,
		defaultMessage: 'An unexpected error occurred',
	},
	okButton: {
		id: `${SCOPE}.guestsTab.okButton`,
		defaultMessage: 'OK',
	},
});

// Error State Messages
const errorStateMessages = defineMessages({
	title: {
		id: `${SCOPE}.errorState.title`,
		defaultMessage: 'Unable to load event',
	},
	description: {
		id: `${SCOPE}.errorState.description`,
		defaultMessage: "We couldn't load the event details. Please check your connection and try again.",
	},
	retryButton: {
		id: `${SCOPE}.errorState.retryButton`,
		defaultMessage: 'Try again',
	},
});

// Notification Messages
const notificationMessages = defineMessages({
	photoPromptPrefix: {
		id: `${SCOPE}.notifications.photoPromptPrefix`,
		defaultMessage: 'Time for a picture:',
	},
});

// Options Menu Messages
const optionsMenuMessages = defineMessages({
	editDetails: {
		id: `${SCOPE}.optionsMenu.editDetails`,
		defaultMessage: 'Edit details',
	},
	cancelEvent: {
		id: `${SCOPE}.optionsMenu.cancelEvent`,
		defaultMessage: 'Cancel event',
	},
	leaveEvent: {
		id: `${SCOPE}.optionsMenu.leaveEvent`,
		defaultMessage: 'Leave event',
	},
	deleteParticipation: {
		id: `${SCOPE}.optionsMenu.deleteParticipation`,
		defaultMessage: 'Delete my participation',
	},
	// Cancel Event Confirmation
	cancelEventTitle: {
		id: `${SCOPE}.optionsMenu.cancelEventTitle`,
		defaultMessage: 'Cancel this event?',
	},
	cancelEventDescription: {
		id: `${SCOPE}.optionsMenu.cancelEventDescription`,
		defaultMessage:
			'This will permanently cancel the event for everyone. All guests will be notified immediately.',
	},
	cancelEventAction: {
		id: `${SCOPE}.optionsMenu.cancelEventAction`,
		defaultMessage: 'This action will:',
	},
	cancelEventActionItem1: {
		id: `${SCOPE}.optionsMenu.cancelEventActionItem1`,
		defaultMessage: 'Send cancellation notifications to all {guestsNumber} guests',
	},
	cancelEventActionItem2: {
		id: `${SCOPE}.optionsMenu.cancelEventActionItem2`,
		defaultMessage: "Remove the event from everyone's calendar",
	},
	cancelEventActionItem3: {
		id: `${SCOPE}.optionsMenu.cancelEventActionItem3`,
		defaultMessage: 'Cannot be undone',
	},
	cancelEventNote: {
		id: `${SCOPE}.optionsMenu.cancelEventNote`,
		defaultMessage: 'Consider rescheduling instead if plans just changed.',
	},
	cancelEventButton: {
		id: `${SCOPE}.optionsMenu.cancelEventButton`,
		defaultMessage: 'Cancel event',
	},
	// Leave Event Confirmation
	leaveEventTitle: {
		id: `${SCOPE}.optionsMenu.leaveEventTitle`,
		defaultMessage: 'Leave this event?',
	},
	leaveEventDescription: {
		id: `${SCOPE}.optionsMenu.leaveEventDescription`,
		defaultMessage: 'You will no longer receive updates and your photo missions will be removed.',
	},
	leaveEventButton: {
		id: `${SCOPE}.optionsMenu.leaveEventButton`,
		defaultMessage: 'Leave event',
	},
	// Delete Participation Confirmation
	deleteParticipationTitle: {
		id: `${SCOPE}.optionsMenu.deleteParticipationTitle`,
		defaultMessage: 'Delete your participation?',
	},
	deleteParticipationDescription: {
		id: `${SCOPE}.optionsMenu.deleteParticipationDescription`,
		defaultMessage: 'This will remove:',
	},
	deleteParticipationItem1: {
		id: `${SCOPE}.optionsMenu.deleteParticipationItem1`,
		defaultMessage: 'Your photos from this event',
	},
	deleteParticipationItem2: {
		id: `${SCOPE}.optionsMenu.deleteParticipationItem2`,
		defaultMessage: 'Your name from the guest list',
	},
	deleteParticipationItem3: {
		id: `${SCOPE}.optionsMenu.deleteParticipationItem3`,
		defaultMessage: 'This event from your history',
	},
	deleteParticipationNote: {
		id: `${SCOPE}.optionsMenu.deleteParticipationNote`,
		defaultMessage: 'Other participants will still see the event and their photos. ',
	},
	deleteParticipationNote2: {
		id: `${SCOPE}.optionsMenu.deleteParticipationNote2`,
		defaultMessage: 'This action cannot be undone. ',
	},
	deleteParticipationButton: {
		id: `${SCOPE}.optionsMenu.deleteParticipationButton`,
		defaultMessage: 'Delete',
	},
});

export default {
	tabs: tabsMessages,
	galleryTab: galleryTabMessages,
	detailsTab: detailsTabMessages,
	guestsTab: guestsTabMessages,
	optionsMenu: optionsMenuMessages,
	errorState: errorStateMessages,
	notifications: notificationMessages,
};
