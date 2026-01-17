import { CommonActions } from '@react-navigation/native';
import { Notification } from '@flow/shared/entities';
import {
	NotificationPayload,
	isValidNotificationPayload,
	validateRequiredFields,
} from '@src/types/notificationPayload';

// Use a more flexible navigation type that works with any navigation object
type NavigationType = {
	dispatch: (action: any) => void;
};

/**
 * Navigate based on notification data from push notification
 * Used when user taps on a push notification
 */
export function navigateFromPushNotification(navigation: NavigationType, payload: NotificationPayload): void {
	// Navigate based on type and verb
	if (payload.type === 'INVITATIONS') {
		switch (payload.verb) {
			case 'INVITE_REVOKED':
			case 'INVITE_RESPONDED':
				if (payload.verb === 'INVITE_RESPONDED' && payload.eventId) {
					navigation.dispatch(
						CommonActions.navigate({
							name: 'Main',
							params: {
								screen: 'FeedTab',
								params: {
									screen: 'EventDetails',
									params: { eventId: payload.eventId, initialTab: 'guests' },
								},
							},
						}),
					);
				} else {
					navigation.dispatch(
						CommonActions.navigate({
							name: 'Main',
							params: {
								screen: 'FeedTab',
								params: { screen: 'Notifications' },
							},
						}),
					);
				}
				break;
			case 'INVITE_RECEIVED':
				if (payload.eventId) {
					navigation.dispatch(
						CommonActions.navigate({
							name: 'Main',
							params: {
								screen: 'FeedTab',
								params: {
									screen: 'EventDetails',
									params: { eventId: payload.eventId },
								},
							},
						}),
					);
				} else {
					navigation.dispatch(
						CommonActions.navigate({
							name: 'Main',
							params: {
								screen: 'FeedTab',
								params: { screen: 'Notifications' },
							},
						}),
					);
				}
				break;
			default:
				navigation.dispatch(
					CommonActions.navigate({
						name: 'Main',
						params: {
							screen: 'FeedTab',
							params: { screen: 'Notifications' },
						},
					}),
				);
		}
	} else if (payload.type === 'EVENT_UPDATES') {
		switch (payload.verb) {
			case 'EVENT_UPDATED':
			case 'EVENT_REMINDER':
				if (payload.eventId) {
					navigation.dispatch(
						CommonActions.navigate({
							name: 'Main',
							params: {
								screen: 'FeedTab',
								params: {
									screen: 'EventDetails',
									params: { eventId: payload.eventId, initialTab: 'details' },
								},
							},
						}),
					);
				} else {
					navigation.dispatch(
						CommonActions.navigate({
							name: 'Main',
							params: {
								screen: 'FeedTab',
								params: { screen: 'Notifications' },
							},
						}),
					);
				}
				break;
			case 'EVENT_STARTED':
				if (payload.eventId) {
					navigation.dispatch(
						CommonActions.navigate({
							name: 'Main',
							params: {
								screen: 'FeedTab',
								params: {
									screen: 'EventDetails',
									params: { eventId: payload.eventId },
								},
							},
						}),
					);
				} else {
					navigation.dispatch(
						CommonActions.navigate({
							name: 'Main',
							params: {
								screen: 'FeedTab',
								params: { screen: 'Notifications' },
							},
						}),
					);
				}
				break;
			default:
				navigation.dispatch(
					CommonActions.navigate({
						name: 'Main',
						params: {
							screen: 'FeedTab',
							params: { screen: 'Notifications' },
						},
					}),
				);
		}
	} else if (payload.type === 'PHOTO_PROMPT') {
		// For PHOTO_PROMPT, navigate to CameraScreen if we have all required data
		if (payload.eventId && payload.promptId && payload.promptTitle) {
			navigation.dispatch(
				CommonActions.navigate({
					name: 'CameraStack',
					params: {
						screen: 'Camera',
						params: {
							eventId: payload.eventId,
							promptId: payload.promptId,
							promptTitle: payload.promptTitle,
						},
					},
				}),
			);
		} else if (payload.eventId) {
			// Fallback to EventDetailsScreen if we don't have prompt details
			navigation.dispatch(
				CommonActions.navigate({
					name: 'Main',
					params: {
						screen: 'FeedTab',
						params: {
							screen: 'EventDetails',
							params: { eventId: payload.eventId },
						},
					},
				}),
			);
		} else {
			navigation.dispatch(
				CommonActions.navigate({
					name: 'Main',
					params: {
						screen: 'FeedTab',
						params: { screen: 'Notifications' },
					},
				}),
			);
		}
	} else {
		// Unknown type - navigate to notifications
		navigation.dispatch(
			CommonActions.navigate({
				name: 'Main',
				params: {
					screen: 'FeedTab',
					params: { screen: 'Notifications' },
				},
			}),
		);
	}
}

/**
 * Navigate based on notification entity from NotificationsScreen
 * Used when user taps on a notification in the in-app notifications list
 */
export function navigateFromNotification(navigation: NavigationType, notification: Notification): void {
	// If notification has data field, try to use it for richer navigation
	if (notification.data) {
		const payload = notification.data;
		
		if (!payload?.notificationId) {
			payload.notificationId = notification.id;
		}
		if (!payload?.eventId) {
			payload.eventId = notification.eventId;
		}

		// Validate the payload and use rich navigation if valid
		if (isValidNotificationPayload(payload) && validateRequiredFields(payload)) {
			navigateFromPushNotification(navigation, payload);
			return;
		}
	}
}
