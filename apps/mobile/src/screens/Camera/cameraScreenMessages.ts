import { defineMessages } from 'react-intl';

const SCOPE = 'flow.screens.Camera';
export const cameraScreenMessages = defineMessages({
	captureButton: {
		id: `${SCOPE}.captureButton`,
		defaultMessage: 'Capture',
	},
	permissionDenied: {
		id: `${SCOPE}.permissionDenied`,
		defaultMessage: 'Camera Access Required',
	},
	permissionMessage: {
		id: `${SCOPE}.permissionMessage`,
		defaultMessage: 'To capture photos for this prompt, we need access to your camera.',
	},
	permissionRequestButton: {
		id: `${SCOPE}.permissionRequestButton`,
		defaultMessage: 'Allow Camera Access',
	},
	permissionSettingsButton: {
		id: `${SCOPE}.permissionSettingsButton`,
		defaultMessage: 'Open Settings',
	},
	permissionCancel: {
		id: `${SCOPE}.permissionCancel`,
		defaultMessage: 'Cancel',
	},
	errorCapturing: {
		id: `${SCOPE}.errorCapturing`,
		defaultMessage: 'Error capturing photos',
	},
	errorMessage: {
		id: `${SCOPE}.errorMessage`,
		defaultMessage: 'Failed to capture photos. Please try again.',
	},
	promptLabel: {
		id: `${SCOPE}.promptLabel`,
		defaultMessage: 'Capture this:',
	},
	capturingBack: {
		id: `${SCOPE}.capturingBack`,
		defaultMessage: 'Capturing back camera...',
	},
	capturingFront: {
		id: `${SCOPE}.capturingFront`,
		defaultMessage: 'Capturing front camera...',
	},
});
