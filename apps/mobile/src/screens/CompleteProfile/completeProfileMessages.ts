import { defineMessages } from 'react-intl';

const SCOPE = 'flow.onboarding.CompleteProfile';
export default defineMessages({
	title: {
		id: `${SCOPE}.title`,
		defaultMessage: 'Create your profile',
	},
	description: {
		id: `${SCOPE}.description`,
		defaultMessage: 'Add your name and photo so friends can find you when creating photo stories',
	},
	primaryAction: {
		id: `${SCOPE}.primaryAction`,
		defaultMessage: 'Next',
	},
	secondaryAction: {
		id: `${SCOPE}.secondaryAction`,
		defaultMessage: 'Back',
	},
	fullNameLabel: {
		id: `${SCOPE}.inputLabel`,
		defaultMessage: 'Full name',
	},
	fullNamePlaceholder: {
		id: `${SCOPE}.inputPlaceholder`,
		defaultMessage: 'Your full name here',
	},
});
