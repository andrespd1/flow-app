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
			defaultMessage: "Back to {stepName}",
		},
});
