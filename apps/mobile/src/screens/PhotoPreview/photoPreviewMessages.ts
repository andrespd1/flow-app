import { defineMessages } from 'react-intl';

export const photoPreviewMessages = defineMessages({
	missionCompleteTitle: {
		id: 'photoPreview.missionCompleteTitle',
		defaultMessage: 'Mission',
	},
	acceptButton: {
		id: 'photoPreview.acceptButton',
		defaultMessage: 'Upload Photos',
	},
	declineButton: {
		id: 'photoPreview.declineButton',
		defaultMessage: 'Retake',
	},
	uploadSuccessMessage: {
		id: 'photoPreview.uploadSuccessMessage',
		defaultMessage: 'Photos uploaded successfully!',
	},
	uploadErrorTitle: {
		id: 'photoPreview.uploadErrorTitle',
		defaultMessage: 'Upload Failed',
	},
	uploadErrorMessage: {
		id: 'photoPreview.uploadErrorMessage',
		defaultMessage: 'Failed to upload photos. Please try again.',
	},
	okButton: {
		id: 'photoPreview.okButton',
		defaultMessage: 'OK',
	},
	uploadQueuedMessage: {
		id: 'photoPreview.uploadQueuedMessage',
		defaultMessage: "Photo saved! Will upload when you're back online.",
	},
});
