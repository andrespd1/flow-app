import { defineMessages } from 'react-intl';

export const SCOPE = 'flow.onboarding.Welcome';
export default defineMessages({
	title: {
		id: `${SCOPE}.title`,
		defaultMessage: 'Welcome to',
	},
	subtitle: {
		id: `${SCOPE}.subtitle`,
		defaultMessage: "Turn any hangout into a photo story you'll actually want to relive.",
	},
	appName: {
		id: `${SCOPE}.appName`,
		defaultMessage: 'Flow',
	},
	getStarted: {
		id: `${SCOPE}.getStarted`,
		defaultMessage: 'Get started',
	},
});
