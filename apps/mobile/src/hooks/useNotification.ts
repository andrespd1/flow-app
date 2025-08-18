import { useNotificationContext, type NotificationOptions } from '@src/contexts/NotificationContext';

export interface UseNotificationReturn {
	showSnackbar: (message: string, options?: NotificationOptions) => string;
	showNotification: (message: string, options?: NotificationOptions) => string;
	hideNotification: (id: string) => void;
	hideAll: () => void;
}

export const useNotification = (): UseNotificationReturn => {
	const context = useNotificationContext();

	return {
		showSnackbar: context.showSnackbar,
		showNotification: context.showNotification,
		hideNotification: context.hideNotification,
		hideAll: context.hideAll,
	};
};
