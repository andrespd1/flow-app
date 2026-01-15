import { defineMessages } from 'react-intl';

const SCOPE = 'flow.onboarding.Auth';
export default defineMessages({
	title: {
		id: `${SCOPE}.title`,
		defaultMessage: 'What is your phone number?',
	},
	description: {
		id: `${SCOPE}.description`,
		defaultMessage: 'We will send you a 6-digit code via SMS or WhatsApp',
	},
	sendCodeBtn: {
		id: `${SCOPE}.sendCodeBtn`,
		defaultMessage: 'Send SMS code',
	},
	callMe: {
		id: `${SCOPE}.callMe`,
		defaultMessage: 'Call me instead',
	},
	sendViaWhatsapp: {
		id: `${SCOPE}.sendViaWhatsapp`,
		defaultMessage: 'Send via WhatsApp',
	},
});
