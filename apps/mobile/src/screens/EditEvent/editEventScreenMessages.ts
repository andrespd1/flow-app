import { defineMessages } from 'react-intl';

const SCOPE = 'flow.screens.EditEvent';

const editEventScreenMessages = defineMessages({
	screenTitle: {
		id: `${SCOPE}.screenTitle`,
		defaultMessage: 'Edit Event',
	},
	eventBasicsTitle: {
		id: `${SCOPE}.eventBasicsTitle`,
		defaultMessage: 'Event basics',
	},
	whenTitle: {
		id: `${SCOPE}.whenTitle`,
		defaultMessage: 'When',
	},
	whereTitle: {
		id: `${SCOPE}.whereTitle`,
		defaultMessage: 'Where',
	},
	updateButton: {
		id: `${SCOPE}.updateButton`,
		defaultMessage: 'Update Event',
	},
	loadingEvent: {
		id: `${SCOPE}.loadingEvent`,
		defaultMessage: 'Loading event...',
	},
	errorLoadingEvent: {
		id: `${SCOPE}.errorLoadingEvent`,
		defaultMessage: 'Failed to load event details',
	},
	errorNotCreator: {
		id: `${SCOPE}.errorNotCreator`,
		defaultMessage: 'Only the event creator can edit this event',
	},
	errorEventCompleted: {
		id: `${SCOPE}.errorEventCompleted`,
		defaultMessage: 'Cannot edit a completed event',
	},
	successMessage: {
		id: `${SCOPE}.successMessage`,
		defaultMessage: 'Event updated successfully',
	},
	errorUpdating: {
		id: `${SCOPE}.errorUpdating`,
		defaultMessage: 'Failed to update event',
	},
	startDateDisabledDisclaimer: {
		id: `${SCOPE}.startDateDisabledDisclaimer`,
		defaultMessage: "Start date can't be edited because the event is already active",
	},
});

export default editEventScreenMessages;
