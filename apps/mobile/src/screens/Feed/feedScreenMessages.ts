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
});
