import { defineMessages } from 'react-intl';

const SCOPE = 'flow.screens.PhotoPreview';
export const photoPreviewMessages = defineMessages({
	missionCompleteTitle: {
		id: `${SCOPE}.missionCompleteTitle`,
		defaultMessage: 'Mission',
	},
	acceptButton: {
		id: `${SCOPE}.acceptButton`,
		defaultMessage: 'Upload Photos',
	},
	declineButton: {
		id: `${SCOPE}.declineButton`,
		defaultMessage: 'Retake',
	},
	uploadSuccessMessage: {
		id: `${SCOPE}.uploadSuccessMessage`,
		defaultMessage: 'Photos uploaded successfully!',
	},
	uploadErrorTitle: {
		id: `${SCOPE}.uploadErrorTitle`,
		defaultMessage: 'Upload Failed',
	},
	uploadErrorMessage: {
		id: `${SCOPE}.uploadErrorMessage`,
		defaultMessage: 'Failed to upload photos. Please try again.',
	},
	okButton: {
		id: `${SCOPE}.okButton`,
		defaultMessage: 'OK',
	},
	uploadQueuedMessage: {
		id: `${SCOPE}.uploadQueuedMessage`,
		defaultMessage: "Photo saved! Will upload when you're back online.",
	},
});
