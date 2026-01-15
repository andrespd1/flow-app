import { defineMessages } from 'react-intl';

const SCOPE = 'flow.screens.EventDetails';
const eventDetailsOptionsMessages = defineMessages({
	eventCancelledTitle: {
		id: `${SCOPE}.eventCancelledTitle`,
		defaultMessage: 'Event Cancelled',
	},
	eventCancelledMessage: {
		id: `${SCOPE}.eventCancelledMessage`,
		defaultMessage: 'The event has been successfully cancelled and removed.',
	},
	errorTitle: {
		id: `${SCOPE}.errorTitle`,
		defaultMessage: 'Error',
	},
	cancelEventErrorMessage: {
		id: `${SCOPE}.cancelEventErrorMessage`,
		defaultMessage: 'Failed to cancel the event',
	},
	unexpectedErrorMessage: {
		id: `${SCOPE}.unexpectedErrorMessage`,
		defaultMessage: 'An unexpected error occurred while cancelling the event',
	},
	participationRemovedTitle: {
		id: `${SCOPE}.participationRemovedTitle`,
		defaultMessage: 'Participation Removed',
	},
	participationRemovedMessage: {
		id: `${SCOPE}.participationRemovedMessage`,
		defaultMessage: 'Your participation has been successfully removed from this event',
	},
	removeParticipationErrorMessage: {
		id: `${SCOPE}.removeParticipationErrorMessage`,
		defaultMessage: 'Failed to remove your participation',
	},
	removeParticipationUnexpectedError: {
		id: `${SCOPE}.removeParticipationUnexpectedError`,
		defaultMessage: 'An unexpected error occurred while removing your participation',
	},
	cancelButton: {
		id: `${SCOPE}.cancelButton`,
		defaultMessage: 'Cancel',
	},
});

export default eventDetailsOptionsMessages;
