import { defineMessages } from 'react-intl';

const SCOPE = 'flow.screens.Feed';
export default defineMessages({
	errorStateTitle: {
		id: `${SCOPE}.errorState.title`,
		defaultMessage: 'Something went wrong',
	},
	errorStateRetry: {
		id: `${SCOPE}.errorState.retry`,
		defaultMessage: 'Try Again',
	},
	emptyStateTitle: {
		id: `${SCOPE}.emptyState.title`,
		defaultMessage: 'Ready to capture your first story?',
	},
	emptyStateSubtitle: {
		id: `${SCOPE}.emptyState.subtitle`,
		defaultMessage: 'Create an event and invite friends to start coordinating amazing group photos.',
	},
	emptyStateButton: {
		id: `${SCOPE}.emptyState.button`,
		defaultMessage: 'Create Event',
	},
	notificationPermissionTitle: {
		id: `${SCOPE}.notificationPermission.title`,
		defaultMessage: "Don't miss out on plans",
	},
	notificationPermissionDescription: {
		id: `${SCOPE}.notificationPermission.description`,
		defaultMessage:
			'Get notified when friends invite you to events, when plans change, and when people are heading to the same spots as you.',
	},
	enableNotifications: {
		id: `${SCOPE}.notificationPermission.enableNotifications`,
		defaultMessage: 'Enable notifications',
	},
	maybeLater: {
		id: `${SCOPE}.notificationPermission.maybeLater`,
		defaultMessage: 'Maybe later',
	},
	notificationBannerTitle: {
		id: `${SCOPE}.notificationBanner.title`,
		defaultMessage: 'Stay in the loop',
	},
	notificationBannerDescription: {
		id: `${SCOPE}.notificationBanner.description`,
		defaultMessage: 'Enable notifications in Settings to never miss event invites',
	},
	notificationBannerAction: {
		id: `${SCOPE}.notificationBanner.action`,
		defaultMessage: 'Open Settings',
	},
});
