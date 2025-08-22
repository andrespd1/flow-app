export const scope = 'flow.onboarding.termsConditions';
import { defineMessages } from 'react-intl';

export default defineMessages({
	title: {
		id: `${scope}.title`,
		defaultMessage: 'Terms and Conditions',
	},
	description: {
		id: `${scope}.description`,
		defaultMessage: 'By continuing, you agree to our Terms of Service and Privacy Policy.',
	},
	primaryAction: {
		id: `${scope}.primaryAction`,
		defaultMessage: 'Accept and Continue',
	},
	secondaryAction: {
		id: `${scope}.secondaryAction`,
		defaultMessage: 'Cancel',
	},
	modalTitle: {
		id: `${scope}.modalTitle`,
		defaultMessage: 'Terms required to continue',
	},
	modalDescription: {
		id: `${scope}.modalDescription`,
		defaultMessage: 'Accepting our Terms and Privacy Policy is required to use Flow.',
	},
	modalAcceptButton: {
		id: `${scope}.modalAcceptButton`,
		defaultMessage: 'Accept terms',
	},
	modalBackButton: {
		id: `${scope}.modalBackButton`,
		defaultMessage: 'Back',
	},
});
