import { defineMessages } from 'react-intl';

const SCOPE = 'flow.onboarding.ValidateOtp';
export default defineMessages({
	title: {
		id: `${SCOPE}.title`,
		defaultMessage: 'Check your phone',
	},
	description: {
		id: `${SCOPE}.description`,
		defaultMessage: 'Enter the code sent to {phoneNumber}',
	},
	primaryAction: {
		id: `${SCOPE}.primaryAction`,
		defaultMessage: 'Verify',
	},
	secondaryAction: {
		id: `${SCOPE}.secondaryAction`,
		defaultMessage: 'Back',
	},
});
