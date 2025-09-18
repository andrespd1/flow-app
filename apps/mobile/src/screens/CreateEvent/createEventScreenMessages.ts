export const scope = 'flow.onboarding.createEvent';
import { defineMessages } from 'react-intl';

export default defineMessages({
	eventTitleStep: {
		title: {
			id: `${scope}.title`,
			defaultMessage: "Let's plan something epic 🎉",
		},
		description: {
			id: `${scope}.description`,
			defaultMessage: 'Create coordinated photo magic with your crew',
		},
		primaryAction: {
			id: `${scope}.primaryAction`,
			defaultMessage: 'Pick dates',
		},
		inputLabel: {
			id: `${scope}.inputLabel`,
			defaultMessage: 'What should we call it?',
		},
		inputPlaceholder: {
			id: `${scope}.inputPlaceholder`,
			defaultMessage: "Your event's vibes",
		},
	},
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
});
