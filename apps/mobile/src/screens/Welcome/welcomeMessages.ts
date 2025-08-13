export const scope = 'flow.onboarding.welcome';
import { defineMessages } from 'react-intl';

export default defineMessages({
	title: {
		id: `${scope}.title`,
		defaultMessage: 'Welcome to',
	},
	subtitle: {
		id: `${scope}.subtitle`,
		defaultMessage: "Turn any hangout into a photo story you'll actually want to relive.",
	},
	appName: {
		id: `${scope}.appName`,
		defaultMessage: 'Flow',
	},
	getStarted: {
		id: `${scope}.getStarted`,
		defaultMessage: 'Get started',
	},
});
