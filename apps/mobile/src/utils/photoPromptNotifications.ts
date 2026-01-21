import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { SCHEDULED_PROMPT_NOTIFICATIONS_KEY } from '@src/constants';

interface ScheduledPromptNotification {
	photoPromptId: string;
	hash: string;
	notificationId: string;
	scheduledAt: string;
}

interface PhotoPrompt {
	id: string;
	title: string;
	body: string;
	hash: string;
	scheduledAt: string;
	assignedUsers: Array<{
		userId: string;
		name: string;
		profilePictureUrl: string | null;
	}>;
}

export const getScheduledNotifications = async (): Promise<Record<string, ScheduledPromptNotification>> => {
	try {
		const stored = await AsyncStorage.getItem(SCHEDULED_PROMPT_NOTIFICATIONS_KEY);
		return stored ? JSON.parse(stored) : {};
	} catch (error) {
		console.error('Failed to load scheduled notifications:', error);
		return {};
	}
};

export const saveScheduledNotifications = async (
	notifications: Record<string, ScheduledPromptNotification>,
): Promise<void> => {
	try {
		await AsyncStorage.setItem(SCHEDULED_PROMPT_NOTIFICATIONS_KEY, JSON.stringify(notifications));
	} catch (error) {
		console.error('Failed to save scheduled notifications:', error);
	}
};

export const schedulePhotoPromptNotification = async (
	eventId: string,
	prompt: PhotoPrompt,
	notificationPrefix: string,
): Promise<string | null> => {
	try {
		const scheduledTime = new Date(prompt.scheduledAt);
		const now = new Date();

		if (scheduledTime <= now) {
			return null;
		}

		const notificationId = await Notifications.scheduleNotificationAsync({
			content: {
				title: `${notificationPrefix} ${prompt.title}`,
				body: prompt.body,
				data: {
					type: 'photo_prompt',
					eventId,
					photoPromptId: prompt.id,
				},
			},
			trigger: {
				type: Notifications.SchedulableTriggerInputTypes.DATE,
				date: scheduledTime,
			},
		});

		return notificationId;
	} catch (error) {
		console.error('Failed to schedule notification:', error);
		return null;
	}
};

export const cancelScheduledNotification = async (notificationId: string): Promise<void> => {
	try {
		await Notifications.cancelScheduledNotificationAsync(notificationId);
	} catch (error) {
		console.error('Failed to cancel notification:', error);
	}
};

export const syncPhotoPromptNotifications = async (
	eventId: string,
	photoPrompts: PhotoPrompt[],
	currentUserId: string,
	notificationPrefix: string,
): Promise<void> => {
	try {
		const storedNotifications = await getScheduledNotifications();
		const updatedNotifications: Record<string, ScheduledPromptNotification> = {};

		const userPrompts = photoPrompts.filter((prompt) =>
			prompt.assignedUsers.some((user) => user.userId === currentUserId),
		);

		const currentPromptIds = new Set(userPrompts.map((p) => p.id));

		for (const [photoPromptId, scheduled] of Object.entries(storedNotifications)) {
			if (!currentPromptIds.has(photoPromptId)) {
				await cancelScheduledNotification(scheduled.notificationId);
			}
		}

		for (const prompt of userPrompts) {
			const existing = storedNotifications[prompt.id];

			if (existing) {
				if (existing.hash === prompt.hash) {
					updatedNotifications[prompt.id] = existing;
					continue;
				} else {
					await cancelScheduledNotification(existing.notificationId);
				}
			}

			const notificationId = await schedulePhotoPromptNotification(eventId, prompt, notificationPrefix);

			if (notificationId) {
				updatedNotifications[prompt.id] = {
					photoPromptId: prompt.id,
					hash: prompt.hash,
					notificationId,
					scheduledAt: prompt.scheduledAt,
				};
			}
		}

		await saveScheduledNotifications(updatedNotifications);
	} catch (error) {
		console.error('Failed to sync photo prompt notifications:', error);
	}
};
