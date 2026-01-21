import { defineMessages } from 'react-intl';

const SCOPE = 'flow.onboarding.TermsConditions';
export default defineMessages({
	title: {
		id: `${SCOPE}.title`,
		defaultMessage: 'Terms & Privacy',
	},
	description: {
		id: `${SCOPE}.description`,
		defaultMessage: 'Please read and accept our Terms of Service and Privacy Policy to continue.',
	},
	primaryAction: {
		id: `${SCOPE}.primaryAction`,
		defaultMessage: 'Accept and Continue',
	},
	secondaryAction: {
		id: `${SCOPE}.secondaryAction`,
		defaultMessage: 'Cancel',
	},
	modalTitle: {
		id: `${SCOPE}.modalTitle`,
		defaultMessage: 'Terms required to continue',
	},
	modalDescription: {
		id: `${SCOPE}.modalDescription`,
		defaultMessage: 'Accepting our Terms and Privacy Policy is required to use Flow.',
	},
	modalAcceptButton: {
		id: `${SCOPE}.modalAcceptButton`,
		defaultMessage: 'Accept terms',
	},
	modalBackButton: {
		id: `${SCOPE}.modalBackButton`,
		defaultMessage: 'Back',
	},
	viewFullPrivacyPolicy: {
		id: `${SCOPE}.viewFullPrivacyPolicy`,
		defaultMessage: 'View full privacy policy',
	},
});
