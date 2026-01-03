import { defineMessages } from 'react-intl';

const SCOPE = 'flow.onboarding.createEvent';

// Event Title Step Messages
const eventTitleStepMessages = defineMessages({
	title: {
		id: `${SCOPE}.eventTitleStep.title`,
		defaultMessage: "Let's plan something epic 🎉",
	},
	description: {
		id: `${SCOPE}.eventTitleStep.description`,
		defaultMessage: 'Create coordinated photo magic with your crew',
	},
	primaryAction: {
		id: `${SCOPE}.eventTitleStep.primaryAction`,
		defaultMessage: 'Pick dates',
	},
	eventTypeDisclaimer: {
		id: `${SCOPE}.eventTitleStep.eventTypeDisclaimer`,
		defaultMessage: "Not sure? We'll figure it out later",
	},
});

// Event Date Step Messages
const eventDateStepMessages = defineMessages({
	description: {
		id: `${SCOPE}.eventDateStep.description`,
		defaultMessage: 'When are we doing this?',
	},
	primaryAction: {
		id: `${SCOPE}.eventDateStep.primaryAction`,
		defaultMessage: 'Choose location',
	},
});

const eventLocationStepMessages = defineMessages({
	description: {
		id: `${SCOPE}.eventLocationStep.description`,
		defaultMessage: 'Where should everyone meet?',
	},
	primaryAction: {
		id: `${SCOPE}.eventLocationStep.primaryAction`,
		defaultMessage: 'Add details',
	},
});

const eventDetailsStepMessages = defineMessages({
	description: {
		id: `${SCOPE}.eventDetailsStep.description`,
		defaultMessage: 'Tell everyone what to expect',
	},
	primaryAction: {
		id: `${SCOPE}.eventDetailsStep.primaryAction`,
		defaultMessage: 'Create event',
	},
	previewDescription: {
		id: `${SCOPE}.eventDetailsStep.previewDescription`,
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
		defaultMessage: 'Get notified when guests RSVP to your events, when someone comments, and when you receive invitations from others.',
	},
	enableNotifications: {
		id: `${SCOPE}.enableNotifications`,
		defaultMessage: 'Enable notifications',
	},
	notNow: {
		id: `${SCOPE}.notNow`,
		defaultMessage: 'Not now',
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
