export const scope = 'flow.feed';
import { defineMessages } from 'react-intl';

export default defineMessages({
	errorStateTitle: {
		id: `${scope}.errorState.title`,
		defaultMessage: 'Something went wrong',
	},
	errorStateRetry: {
		id: `${scope}.errorState.retry`,
		defaultMessage: 'Try Again',
	},
	emptyStateTitle: {
		id: `${scope}.emptyState.title`,
		defaultMessage: 'Ready to capture your first story?',
	},
	emptyStateSubtitle: {
		id: `${scope}.emptyState.subtitle`,
		defaultMessage: 'Create an event and invite friends to start coordinating amazing group photos.',
	},
	emptyStateButton: {
		id: `${scope}.emptyState.button`,
		defaultMessage: 'Create Event',
	},
	notificationPermissionTitle: {
		id: `${scope}.notificationPermission.title`,
		defaultMessage: "Don't miss out on plans",
	},
	notificationPermissionDescription: {
		id: `${scope}.notificationPermission.description`,
		defaultMessage: 'Get notified when friends invite you to events, when plans change, and when people are heading to the same spots as you.',
	},
	enableNotifications: {
		id: `${scope}.notificationPermission.enableNotifications`,
		defaultMessage: 'Enable notifications',
	},
	maybeLater: {
		id: `${scope}.notificationPermission.maybeLater`,
		defaultMessage: 'Maybe later',
	},
	notificationBannerTitle: {
		id: `${scope}.notificationBanner.title`,
		defaultMessage: 'Stay in the loop',
	},
	notificationBannerDescription: {
		id: `${scope}.notificationBanner.description`,
		defaultMessage: 'Enable notifications in Settings to never miss event invites',
	},
	notificationBannerAction: {
		id: `${scope}.notificationBanner.action`,
		defaultMessage: 'Open Settings',
	},
});
