import { defineMessages } from 'react-intl';

const SCOPE = 'flow.screens.Notifications';
export const NotificationsScreenMessages = defineMessages({
	title: {
		id: `${SCOPE}.title`,
		defaultMessage: 'Notifications',
	},
	markAllAsRead: {
		id: `${SCOPE}.markAllAsRead`,
		defaultMessage: 'Mark all as read',
	},
	today: {
		id: `${SCOPE}.today`,
		defaultMessage: 'Today',
	},
	yesterday: {
		id: `${SCOPE}.yesterday`,
		defaultMessage: 'Yesterday',
	},
	thisWeek: {
		id: `${SCOPE}.thisWeek`,
		defaultMessage: 'This Week',
	},
	thisMonth: {
		id: `${SCOPE}.thisMonth`,
		defaultMessage: 'This Month',
	},
	older: {
		id: `${SCOPE}.older`,
		defaultMessage: 'Older',
	},
	emptyStatePrimary: {
		id: `${SCOPE}.emptyStatePrimary`,
		defaultMessage: "You're all caught up!",
	},
	emptyStateSecondary: {
		id: `${SCOPE}.emptyStateSecondary`,
		defaultMessage: "You'll receive notifications for:",
	},
	emptyStateInvitations: {
		id: `${SCOPE}.emptyStateInvitations`,
		defaultMessage: 'Event invitations',
	},
	emptyStatePhotos: {
		id: `${SCOPE}.emptyStatePhotos`,
		defaultMessage: 'New photos & prompts',
	},
	emptyStateUpdates: {
		id: `${SCOPE}.emptyStateUpdates`,
		defaultMessage: 'Event updates',
	},
	errorLoading: {
		id: `${SCOPE}.errorLoading`,
		defaultMessage: 'Failed to load notifications',
	},
	errorMarkingAsRead: {
		id: `${SCOPE}.errorMarkingAsRead`,
		defaultMessage: 'Failed to mark notifications as read',
	},
	retry: {
		id: `${SCOPE}.retry`,
		defaultMessage: 'Retry',
	},
});
