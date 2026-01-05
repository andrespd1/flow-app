export const scope = 'flow.eventDetailsOptions';
import { defineMessages } from 'react-intl';

const eventDetailsOptionsMessages = defineMessages({
	eventCancelledTitle: {
		id: `${scope}.eventCancelledTitle`,
		defaultMessage: 'Event Cancelled',
	},
	eventCancelledMessage: {
		id: `${scope}.eventCancelledMessage`,
		defaultMessage: 'The event has been successfully cancelled and removed.',
	},
	errorTitle: {
		id: `${scope}.errorTitle`,
		defaultMessage: 'Error',
	},
	cancelEventErrorMessage: {
		id: `${scope}.cancelEventErrorMessage`,
		defaultMessage: 'Failed to cancel the event',
	},
	unexpectedErrorMessage: {
		id: `${scope}.unexpectedErrorMessage`,
		defaultMessage: 'An unexpected error occurred while cancelling the event',
	},
});

export default eventDetailsOptionsMessages;
