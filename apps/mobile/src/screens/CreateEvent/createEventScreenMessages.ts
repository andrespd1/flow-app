export const scope = 'flow.onboarding.createEvent';
import { defineMessages } from 'react-intl';

// Event Title Step Messages
const eventTitleStepMessages = defineMessages({
	title: {
		id: `${scope}.eventTitleStep.title`,
		defaultMessage: "Let's plan something epic 🎉",
	},
	description: {
		id: `${scope}.eventTitleStep.description`,
		defaultMessage: 'Create coordinated photo magic with your crew',
	},
	primaryAction: {
		id: `${scope}.eventTitleStep.primaryAction`,
		defaultMessage: 'Pick dates',
	},
	inputLabel: {
		id: `${scope}.eventTitleStep.inputLabel`,
		defaultMessage: 'What should we call it?',
	},
	inputPlaceholder: {
		id: `${scope}.eventTitleStep.inputPlaceholder`,
		defaultMessage: "Your event's vibes",
	},
	categoryLabel: {
		id: `${scope}.eventTitleStep.categoryLabel`,
		defaultMessage: 'What kind of hangout?',
	},
	// Category labels
	categoryParty: {
		id: `${scope}.eventTitleStep.categoryParty`,
		defaultMessage: '🎉 Party',
	},
	categoryFood: {
		id: `${scope}.eventTitleStep.categoryFood`,
		defaultMessage: '🍕 Food',
	},
	categoryDrinks: {
		id: `${scope}.eventTitleStep.categoryDrinks`,
		defaultMessage: '🍻 Drinks',
	},
	categoryOutdoor: {
		id: `${scope}.eventTitleStep.categoryOutdoor`,
		defaultMessage: '🏖️ Outdoor',
	},
	categoryMusic: {
		id: `${scope}.eventTitleStep.categoryMusic`,
		defaultMessage: '🎵 Music',
	},
	categoryChill: {
		id: `${scope}.eventTitleStep.categoryChill`,
		defaultMessage: '☕ Chill',
	},
	categoryGaming: {
		id: `${scope}.eventTitleStep.categoryGaming`,
		defaultMessage: '🎮 Gaming',
	},
	categoryTravel: {
		id: `${scope}.eventTitleStep.categoryTravel`,
		defaultMessage: '✈️ Travel',
	},
	eventTypeDisclaimer: {
		id: '${scope}.eventTitleStep.eventTypeDisclaimer',
		defaultMessage: "Not sure? We'll figure it out later",
	},
});

// Event Date Step Messages
const eventDateStepMessages = defineMessages({
	description: {
		id: `${scope}.eventDateStep.description`,
		defaultMessage: 'When are we doing this?',
	},
	primaryAction: {
		id: `${scope}.eventDateStep.primaryAction`,
		defaultMessage: 'Choose location',
	},
	startDateUtc: {
		id: `${scope}.eventDateStep.startDateUtc`,
		defaultMessage: 'Starts',
	},
	endDateUtc: {
		id: `${scope}.eventDateStep.endDateUtc`,
		defaultMessage: 'Ends',
	},
	// Error messages
	startDateRequired: {
		id: `${scope}.eventDateStep.startDateRequired`,
		defaultMessage: 'Start date is required',
	},
	endDateRequired: {
		id: `${scope}.eventDateStep.endDateRequired`,
		defaultMessage: 'End date is required',
	},
	startDateTooEarly: {
		id: `${scope}.eventDateStep.startDateTooEarly`,
		defaultMessage: "Start date can't be before today's current time",
	},
	endDateTooEarly: {
		id: `${scope}.eventDateStep.endDateTooEarly`,
		defaultMessage: "End date can't be before today's current time",
	},
	endDateBeforeStart: {
		id: `${scope}.eventDateStep.endDateBeforeStart`,
		defaultMessage: "End date can't be before start date",
	},
});

const eventLocationStepMessages = defineMessages({
	description: {
		id: `${scope}.eventLocationStep.description`,
		defaultMessage: 'Where should everyone meet?',
	},
	primaryAction: {
		id: `${scope}.eventLocationStep.primaryAction`,
		defaultMessage: 'Add details',
	},
	searchPlaceholder: {
		id: `${scope}.eventLocationStep.searchPlaceholder`,
		defaultMessage: 'Search for a location...',
	},
	permissionModalTitle: {
		id: `${scope}.eventLocationStep.permissionModalTitle`,
		defaultMessage: 'Search nearby places faster',
	},
	permissionModalDescription: {
		id: `${scope}.eventLocationStep.permissionModalDescription`,
		defaultMessage: 'Allow location to see nearby venues first and get better search suggestions as you type',
	},
	enableLocation: {
		id: `${scope}.eventLocationStep.enableLocation`,
		defaultMessage: 'Enable location',
	},
	openSettings: {
		id: `${scope}.eventLocationStep.openSettings`,
		defaultMessage: 'Open Settings',
	},
	enterManually: {
		id: `${scope}.eventLocationStep.enterManually`,
		defaultMessage: 'Enter manually',
	},
	// Error messages
	locationRequired: {
		id: `${scope}.eventLocationStep.locationRequired`,
		defaultMessage: 'Please search and select a location',
	},
});

const eventDetailsStepMessages = defineMessages({
	description: {
		id: `${scope}.eventDetailsStep.description`,
		defaultMessage: 'Tell everyone what to expect',
	},
	primaryAction: {
		id: `${scope}.eventDetailsStep.primaryAction`,
		defaultMessage: 'Create event',
	},
	descriptionLabel: {
		id: `${scope}.eventDetailsStep.descriptionLabel`,
		defaultMessage: 'Description',
	},
	descriptionPlaceholder: {
		id: `${scope}.eventDetailsStep.descriptionPlaceholder`,
		defaultMessage: 'Competitive vibes, good music, snacks covered 🍕',
	},
	descriptionRequired: {
		id: `${scope}.eventDetailsStep.descriptionRequired`,
		defaultMessage: 'Description is required',
	},
	previewDescription: {
		id: `${scope}.eventDetailsStep.previewDescription`,
		defaultMessage: 'Your event looks like',
	},
});

// Global/Shared Messages
const globalMessages = defineMessages({
	backTo: {
		id: `${scope}.backTo`,
		defaultMessage: 'Back to {stepName}',
	},
	discardEventTitle: {
		id: `${scope}.discardEventTitle`,
		defaultMessage: 'Discard your event?',
	},
	discardEventDescription: {
		id: `${scope}.discardEventDescription`,
		defaultMessage:
			"Your event details won't be saved. You'll need to start over if you want to create this event later.",
	},
	leaveAnyway: {
		id: `${scope}.leaveAnyway`,
		defaultMessage: 'Leave anyway',
	},
	keepCreating: {
		id: `${scope}.keepCreating`,
		defaultMessage: 'Keep creating',
	},
	createEventErrorTitle: {
		id: `${scope}.createEventErrorTitle`,
		defaultMessage: 'Failed to create event',
	},
	createEventErrorMessage: {
		id: `${scope}.createEventErrorMessage`,
		defaultMessage: 'Something went wrong. Please try again.',
	},
	successTitle: {
		id: `${scope}.successTitle`,
		defaultMessage: 'Your hangout is live!',
	},
	successDescription: {
		id: `${scope}.successDescription`,
		defaultMessage: 'Time to gather your crew and start capturing epic moments together.',
	},
	invitePeopleButton: {
		id: `${scope}.invitePeopleButton`,
		defaultMessage: 'Invite people',
	},
	seeFullDetailsButton: {
		id: `${scope}.seeFullDetailsButton`,
		defaultMessage: 'See full details',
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
