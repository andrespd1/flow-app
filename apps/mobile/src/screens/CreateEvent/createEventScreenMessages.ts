import { defineMessages } from 'react-intl';

const SCOPE = 'flow.screens.CreateEvent';

const EVENT_TITLE_SCOPE = 'evenTitleStep';
const eventTitleStepMessages = defineMessages({
	stepName: {
		id: `${SCOPE}.${EVENT_TITLE_SCOPE}.stepName`,
		defaultMessage: 'title',
	},
	title: {
		id: `${SCOPE}.${EVENT_TITLE_SCOPE}.title`,
		defaultMessage: "Let's plan something epic 🎉",
	},
	description: {
		id: `${SCOPE}.${EVENT_TITLE_SCOPE}.description`,
		defaultMessage: 'Create coordinated photo magic with your crew',
	},
	primaryAction: {
		id: `${SCOPE}.${EVENT_TITLE_SCOPE}.primaryAction`,
		defaultMessage: 'Pick dates',
	},
	eventTypeDisclaimer: {
		id: `${SCOPE}.${EVENT_TITLE_SCOPE}.eventTypeDisclaimer`,
		defaultMessage: "Not sure? We'll figure it out later",
	},
});

const EVENT_DATE_SCOPE = 'eventDateStep';
const eventDateStepMessages = defineMessages({
	stepName: {
		id: `${SCOPE}.${EVENT_DATE_SCOPE}.stepName`,
		defaultMessage: 'dates',
	},
	description: {
		id: `${SCOPE}.${EVENT_DATE_SCOPE}.description`,
		defaultMessage: 'When are we doing this?',
	},
	primaryAction: {
		id: `${SCOPE}.${EVENT_DATE_SCOPE}.primaryAction`,
		defaultMessage: 'Choose location',
	},
});

const EVENT_LOCATION_SCOPE = 'eventLocationStep';
const eventLocationStepMessages = defineMessages({
	stepName: {
		id: `${SCOPE}.${EVENT_LOCATION_SCOPE}.stepName`,
		defaultMessage: 'location',
	},
	description: {
		id: `${SCOPE}.${EVENT_LOCATION_SCOPE}.description`,
		defaultMessage: 'Where should everyone meet?',
	},
	primaryAction: {
		id: `${SCOPE}.${EVENT_LOCATION_SCOPE}.primaryAction`,
		defaultMessage: 'Add details',
	},
});

const EVENT_DETAILS_SCOPE = 'eventDetailsStep';
const eventDetailsStepMessages = defineMessages({
	stepName: {
		id: `${SCOPE}.${EVENT_DETAILS_SCOPE}.stepName`,
		defaultMessage: 'details',
	},
	description: {
		id: `${SCOPE}.${EVENT_DETAILS_SCOPE}.description`,
		defaultMessage: 'Tell everyone what to expect',
	},
	primaryAction: {
		id: `${SCOPE}.${EVENT_DETAILS_SCOPE}.primaryAction`,
		defaultMessage: 'Create event',
	},
	previewDescription: {
		id: `${SCOPE}.${EVENT_DETAILS_SCOPE}.previewDescription`,
		defaultMessage: 'Your event looks like',
	},
});

// Global/Shared Messages
const globalMessages = defineMessages({
	backTo: {
		id: `${SCOPE}.backTo`,
		defaultMessage: 'Back to {stepName}',
	},
	discardEventTitle: {
		id: `${SCOPE}.discardEventTitle`,
		defaultMessage: 'Discard your event?',
	},
	discardEventDescription: {
		id: `${SCOPE}.discardEventDescription`,
		defaultMessage:
			"Your event details won't be saved. You'll need to start over if you want to create this event later.",
	},
	leaveAnyway: {
		id: `${SCOPE}.leaveAnyway`,
		defaultMessage: 'Leave anyway',
	},
	keepCreating: {
		id: `${SCOPE}.keepCreating`,
		defaultMessage: 'Keep creating',
	},
	createEventErrorTitle: {
		id: `${SCOPE}.createEventErrorTitle`,
		defaultMessage: 'Failed to create event',
	},
	createEventErrorMessage: {
		id: `${SCOPE}.createEventErrorMessage`,
		defaultMessage: 'Something went wrong. Please try again.',
	},
	successTitle: {
		id: `${SCOPE}.successTitle`,
		defaultMessage: 'Your hangout is live!',
	},
	successDescription: {
		id: `${SCOPE}.successDescription`,
		defaultMessage: 'Time to gather your crew and start capturing epic moments together.',
	},
	invitePeopleButton: {
		id: `${SCOPE}.invitePeopleButton`,
		defaultMessage: 'Invite people',
	},
	seeFullDetailsButton: {
		id: `${SCOPE}.seeFullDetailsButton`,
		defaultMessage: 'See full details',
	},
	notificationPermissionTitle: {
		id: `${SCOPE}.notificationPermissionTitle`,
		defaultMessage: 'Never miss a beat',
	},
	notificationPermissionDescription: {
		id: `${SCOPE}.notificationPermissionDescription`,
		defaultMessage:
			'Get notified when guests RSVP to your events, when someone comments, and when you receive invitations from others.',
	},
	enableNotifications: {
		id: `${SCOPE}.enableNotifications`,
		defaultMessage: 'Enable notifications',
	},
	notNow: {
		id: `${SCOPE}.notNow`,
		defaultMessage: 'Not now',
	},
	selectStartEndDates: {
		id: `${SCOPE}.selectStartEndDates`,
		defaultMessage: 'Please select start and end dates',
	},
	selectLocation: {
		id: `${SCOPE}.selectLocation`,
		defaultMessage: 'Please select a location',
	},
	provideDescription: {
		id: `${SCOPE}.provideDescription`,
		defaultMessage: 'Please provide a description',
	},
});

// Compose into nested structure for easy access
export default {
	eventTitleStep: eventTitleStepMessages,
	eventDateStep: eventDateStepMessages,
	eventLocationStep: eventLocationStepMessages,
	eventDetailsStep: eventDetailsStepMessages,
	...globalMessages, // Spread global messages at root level
};
