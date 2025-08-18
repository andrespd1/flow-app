import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNotificationContext, type NotificationItem } from '@src/contexts/NotificationContext';
import Snackbar from '../Snackbar';

// Extract render function outside component to prevent recreation
const renderNotificationComponent = (
	notification: NotificationItem,
	hideNotification: (id: string) => void,
) => {
	switch (notification.notificationType) {
		case 'snackbar':
			return (
				<Snackbar
					message={notification.message}
					iconName={notification.icon}
					iconLibrary={notification.iconLibrary}
					position={notification.position}
					backgroundColor={notification.backgroundColor}
					type={notification.type}
					onHide={() => hideNotification(notification.id)}
					visible={true}
				/>
			);
		case 'notification':
			// Future implementation for larger notification component
			// return <Notification {...notification} onHide={() => hideNotification(notification.id)} />
			return null;
		default:
			return null;
	}
};

const NotificationRenderer = () => {
	const { notifications, hideNotification } = useNotificationContext();

	// Only show the first notification in the queue
	const currentNotification = notifications[0] || null;

	// Extract values to optimize useEffect dependencies
	const notificationId = currentNotification?.id;
	const duration = currentNotification?.duration;

	// Auto-hide notification after duration
	useEffect(() => {
		if (!notificationId || !duration) return;

		const timer = setTimeout(() => {
			hideNotification(notificationId);
		}, duration);

		return () => clearTimeout(timer);
	}, [notificationId, duration, hideNotification]);

	if (!currentNotification) {
		return null;
	}

	return (
		<View style={styles.container} pointerEvents="box-none">
			{renderNotificationComponent(currentNotification, hideNotification)}
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		...StyleSheet.absoluteFillObject,
		zIndex: 9999,
	},
});

export default NotificationRenderer;
