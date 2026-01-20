import { IconLibrary } from '../../base';
import { Theme } from '@src/theme';

interface IconConfig {
	name: string;
	backgroundColor?: string;
	color?: string;
	library?: IconLibrary;
}

export const getIconConfig = (
	variant: 'pending' | 'others' | 'completed',
	hasThumbnails: boolean,
	isRequestingChange: boolean,
	theme: Theme,
): IconConfig => {
	if (hasThumbnails) {
		return {
			name: 'checkmark-circle',
			backgroundColor: theme.colors.photoPromptItem.iconCircleCompleted,
		};
	}

	if (variant === 'pending') {
		// TODO: Needs to be implemented for Rerolling mission
		// if (isRequestingChange) {
		// 	return {
		// 		name: 'close',
		// 		backgroundColor: theme.colors.photoPromptItem.iconCircleError,
		// 		color: theme.colors.photoPromptItem.iconTextError,
		// 	};
		// }
		// return {
		// 	name: 'sync',
		// 	backgroundColor: theme.colors.photoPromptItem.iconCirclePending,
		// };
	}

	if (variant === 'others') {
		return {
			name: 'person-sharp',
			backgroundColor: theme.colors.photoPromptItem.iconCircleIncomplete,
		};
	}

	return {
		name: 'camera-off',
		library: 'feather' as IconLibrary,
		color: theme.colors.photoPromptItem.iconIncomplete,
		backgroundColor: theme.colors.photoPromptItem.iconCircleIncomplete,
	};
};
