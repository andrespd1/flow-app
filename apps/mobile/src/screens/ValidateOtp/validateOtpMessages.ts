export const scope = 'flow.onboarding.validateOtp';
import { defineMessages } from 'react-intl';

export default defineMessages({
	title: {
		id: `${scope}.title`,
		defaultMessage: 'Check your phone',
	},
	description: {
		id: `${scope}.description`,
		defaultMessage: 'Enter the code sent to {phoneNumber}',
	},
	primaryAction: {
		id: `${scope}.primaryAction`,
		defaultMessage: 'Verify',
	},
	secondaryAction: {
		id: `${scope}.secondaryAction`,
		defaultMessage: 'Back',
	},
});
