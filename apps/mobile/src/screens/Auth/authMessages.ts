export const scope = 'flow.onboarding.auth';
import { defineMessages } from 'react-intl';

export default defineMessages({
	title: {
		id: `${scope}.title`,
		defaultMessage: 'What is your phone number?',
	},
	description: {
		id: `${scope}.description`,
		defaultMessage: 'We will send you a 6-digit code via SMS or WhatsApp',
	},
	sendCodeBtn: {
		id: `${scope}.sendCodeBtn`,
		defaultMessage: 'Send SMS code',
	},
	callMe: {
		id: `${scope}.callMe`,
		defaultMessage: 'Call me instead',
	},
	sendViaWhatsapp: {
		id: `${scope}.sendViaWhatsapp`,
		defaultMessage: 'Send via WhatsApp',
	},
});
