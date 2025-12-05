import { defineMessages } from 'react-intl';

export const cameraScreenMessages = defineMessages({
	captureButton: {
		id: 'camera.captureButton',
		defaultMessage: 'Capture',
	},
	permissionDenied: {
		id: 'camera.permissionDenied',
		defaultMessage: 'Camera Access Required',
	},
	permissionMessage: {
		id: 'camera.permissionMessage',
		defaultMessage: 'To capture photos for this prompt, we need access to your camera.',
	},
	permissionRequestButton: {
		id: 'camera.permissionRequestButton',
		defaultMessage: 'Allow Camera Access',
	},
	permissionSettingsButton: {
		id: 'camera.permissionSettingsButton',
		defaultMessage: 'Open Settings',
	},
	permissionCancel: {
		id: 'camera.permissionCancel',
		defaultMessage: 'Cancel',
	},
	errorCapturing: {
		id: 'camera.errorCapturing',
		defaultMessage: 'Error capturing photos',
	},
	errorMessage: {
		id: 'camera.errorMessage',
		defaultMessage: 'Failed to capture photos. Please try again.',
	},
	promptLabel: {
		id: 'camera.promptLabel',
		defaultMessage: 'Capture this:',
	},
	capturingBack: {
		id: 'camera.capturingBack',
		defaultMessage: 'Capturing back camera...',
	},
	capturingFront: {
		id: 'camera.capturingFront',
		defaultMessage: 'Capturing front camera...',
	},
});
