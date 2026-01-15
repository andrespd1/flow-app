import { defineMessages } from 'react-intl';

const SCOPE = 'flow.components.PhotoPromptItem';

export const PhotoPromptItemMessages = defineMessages({
	uploading: {
		id: `${SCOPE}.uploading`,
		defaultMessage: 'Uploading...',
	},
	sharedWith: {
		id: `${SCOPE}.sharedWith`,
		defaultMessage: 'Shared with: ',
	},
	assignedTo: {
		id: `${SCOPE}.assignedTo`,
		defaultMessage: 'Assigned to: ',
	},
	changeRequestPrompt: {
		id: `${SCOPE}.changeRequestPrompt`,
		defaultMessage: "Don't like this photo mission? Tell us what you'd prefer!",
	},
	changeRequestPlaceholder: {
		id: `${SCOPE}.changeRequestPlaceholder`,
		defaultMessage: "e.g., 'More action shots' or 'Focus on food'",
	},
});
