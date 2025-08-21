export const scope = 'flow.onboarding.completeProfile';
import { defineMessages } from 'react-intl';

export default defineMessages({
	title: {
		id: `${scope}.title`,
		defaultMessage: 'Create your profile',
	},
	description: {
		id: `${scope}.description`,
		defaultMessage: 'Add your name and photo so friends can find you when creating photo stories',
	},
	primaryAction: {
		id: `${scope}.primaryAction`,
		defaultMessage: 'Next',
	},
	secondaryAction: {
		id: `${scope}.secondaryAction`,
		defaultMessage: 'Back',
	},
});
