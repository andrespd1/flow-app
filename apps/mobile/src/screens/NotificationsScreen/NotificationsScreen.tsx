import { useState, useCallback, useLayoutEffect } from 'react';
import {
	View,
	StyleSheet,
	SectionList,
	RefreshControl,
	ActivityIndicator,
	Alert,
	Pressable,
} from 'react-native';
import { CommonActions, useFocusEffect, useNavigation } from '@react-navigation/native';
import { Container } from '@components/base/Container';
import { Text } from '@components/base/Text';
import { useTheme } from '@theme/context';
import { useIntl } from 'react-intl';
import { NotificationsScreenMessages } from './NotificationsScreenMessages';
import { NotificationItem } from './components/NotificationItem';
import { NotificationEmptyState } from './components/NotificationEmptyState';
import { notificationsService } from '@services/notificationsService';
import { Notification } from '@flow/shared/entities';
import { isToday, isYesterday, parseISO, isThisWeek, isThisMonth, differenceInMonths } from 'date-fns';
import { useNotificationState } from '@src/contexts/NotificationStateContext';

interface NotificationSection {
	title: string;
	data: Notification[];
}

export function NotificationsScreen() {
	const { theme } = useTheme();
	const intl = useIntl();
	const { refreshUnreadCount } = useNotificationState();
	const navigation = useNavigation();

	const [notifications, setNotifications] = useState<Notification[]>([]);
	const [sections, setSections] = useState<NotificationSection[]>([]);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const hasUnreadNotifications = notifications.some((n) => !n.readAtUtc);

	// Helper function to sort notifications by date (most recent first)
	const sortNotificationsByDate = (notifications: Notification[]): Notification[] => {
		return notifications.sort((a, b) => {
			const dateA = new Date(a.sentAtUtc || a.createdAtUtc).getTime();
			const dateB = new Date(b.sentAtUtc || b.createdAtUtc).getTime();
			return dateB - dateA; // Descending order (most recent first)
		});
	};

	const groupNotificationsByDate = (notifs: Notification[]): NotificationSection[] => {
		const todayNotifs: Notification[] = [];
		const yesterdayNotifs: Notification[] = [];
		const thisWeekNotifs: Notification[] = [];
		const thisMonthNotifs: Notification[] = [];
		const olderNotifs: Notification[] = [];

		notifs.forEach((notif) => {
			// Use sentAtUtc if available, otherwise fall back to createdAtUtc for scheduled notifications
			const dateString = notif.sentAtUtc || notif.createdAtUtc;

			if (!dateString) {
				olderNotifs.push(notif);
				return;
			}

			const date = parseISO(dateString);

			if (isToday(date)) {
				todayNotifs.push(notif);
			} else if (isYesterday(date)) {
				yesterdayNotifs.push(notif);
			} else if (isThisWeek(date, { weekStartsOn: 1 })) {
				// Week starts on Monday
				thisWeekNotifs.push(notif);
			} else if (isThisMonth(date)) {
				thisMonthNotifs.push(notif);
			} else {
				// Group by month for older notifications
				olderNotifs.push(notif);
			}
		});

		// Sort each section by date (most recent first)
		const result: NotificationSection[] = [];

		if (todayNotifs.length > 0) {
			result.push({
				title: intl.formatMessage(NotificationsScreenMessages.today),
				data: sortNotificationsByDate(todayNotifs),
			});
		}
		if (yesterdayNotifs.length > 0) {
			result.push({
				title: intl.formatMessage(NotificationsScreenMessages.yesterday),
				data: sortNotificationsByDate(yesterdayNotifs),
			});
		}
		if (thisWeekNotifs.length > 0) {
			result.push({
				title: intl.formatMessage(NotificationsScreenMessages.thisWeek),
				data: sortNotificationsByDate(thisWeekNotifs),
			});
		}
		if (thisMonthNotifs.length > 0) {
			result.push({
				title: intl.formatMessage(NotificationsScreenMessages.thisMonth),
				data: sortNotificationsByDate(thisMonthNotifs),
			});
		}
		if (olderNotifs.length > 0) {
			result.push({
				title: intl.formatMessage(NotificationsScreenMessages.older),
				data: sortNotificationsByDate(olderNotifs),
			});
		}

		return result;
	};

	const fetchNotifications = async (showLoader = true) => {
		if (showLoader) {
			setLoading(true);
		}
		setError(null);

		const response = await notificationsService.getNotifications();

		if (response.success && response.notifications) {
			setNotifications(response.notifications);
			setSections(groupNotificationsByDate(response.notifications));
		} else {
			setError(response.error || intl.formatMessage(NotificationsScreenMessages.errorLoading));
		}

		setLoading(false);
		setRefreshing(false);
	};

	const handleRefresh = () => {
		setRefreshing(true);
		fetchNotifications(false);
	};

	const handleNotificationPress = async (notification: Notification) => {
		// Mark as read if unread
		if (!notification.readAtUtc) {
			const optimisticNotifications = notifications.map((n) =>
				n.id === notification.id ? { ...n, readAtUtc: new Date().toISOString() } : n,
			);
			setNotifications(optimisticNotifications);
			setSections(groupNotificationsByDate(optimisticNotifications));

			const response = await notificationsService.markNotificationsAsRead([notification.id]);

			if (response.success) {
				// Refresh the unread count from the server
				await refreshUnreadCount();
			} else {
				setNotifications(notifications);
				setSections(groupNotificationsByDate(notifications));
				Alert.alert(
					'Error',
					response.error || intl.formatMessage(NotificationsScreenMessages.errorMarkingAsRead),
				);
			}
		}

		// Navigate to EventDetails if eventId exists
		if (notification.eventId) {
			navigation.dispatch(
				CommonActions.navigate({
					name: 'FeedTab',
					params: {
						screen: 'EventDetails',
						params: { eventId: notification.eventId },
					},
				}),
			);
		}
	};

	const markAllAsRead = async () => {
		const unreadIds = notifications.filter((n) => !n.readAtUtc).map((n) => n.id);

		if (unreadIds.length === 0) return;

		const now = new Date().toISOString();
		const optimisticNotifications = notifications.map((n) =>
			unreadIds.includes(n.id) ? { ...n, readAtUtc: now } : n,
		);
		setNotifications(optimisticNotifications);
		setSections(groupNotificationsByDate(optimisticNotifications));

		const response = await notificationsService.markNotificationsAsRead(unreadIds);

		if (response.success) {
			// Refresh the unread count from the server
			await refreshUnreadCount();
		} else {
			setNotifications(notifications);
			setSections(groupNotificationsByDate(notifications));
			Alert.alert(
				'Error',
				response.error || intl.formatMessage(NotificationsScreenMessages.errorMarkingAsRead),
			);
		}
	};

	useLayoutEffect(() => {
		if (!loading) {
			const markAllText = intl.formatMessage(NotificationsScreenMessages.markAllAsRead);
			navigation.setOptions({
				actions: [
					{
						icon: 'checkmark-done',
						text: markAllText,
						onPress: markAllAsRead,
						disabled: !hasUnreadNotifications,
					},
				],
			});
		}
	}, [hasUnreadNotifications, loading, navigation, intl, markAllAsRead]);

	useFocusEffect(
		useCallback(() => {
			fetchNotifications();
			refreshUnreadCount();
		}, [refreshUnreadCount]),
	);

	const renderSectionHeader = ({ section }: { section: NotificationSection }) => (
		<View
			style={[
				styles.sectionHeader,
				{ backgroundColor: theme.colors.notification.sectionHeaderBackground },
			]}
		>
			<Text
				size="base"
				weight="semibold"
				style={[
					styles.sectionHeaderText,
					{
						color: theme.colors.notification.sectionHeaderText,
					},
				]}
			>
				{section.title}
			</Text>
		</View>
	);

	const renderItem = ({ item }: { item: Notification }) => (
		<NotificationItem notification={item} onPress={handleNotificationPress} />
	);

	if (loading) {
		return (
			<Container>
				<View style={styles.centerContainer}>
					<ActivityIndicator size="large" color={theme.colors.primary} />
				</View>
			</Container>
		);
	}

	if (error) {
		return (
			<Container>
				<View style={styles.centerContainer}>
					<Text
						size="xl"
						style={[
							styles.errorText,
							{
								color: theme.colors.error,
							},
						]}
					>
						{error}
					</Text>
					<Pressable
						onPress={() => fetchNotifications()}
						style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
					>
						<Text
							size="xl"
							weight="semibold"
							style={[
								styles.retryButtonText,
								{
									color: theme.colors.textOnPrimary,
								},
							]}
						>
							{intl.formatMessage(NotificationsScreenMessages.retry)}
						</Text>
					</Pressable>
				</View>
			</Container>
		);
	}

	if (notifications.length === 0) {
		return (
			<Container>
				<NotificationEmptyState />
			</Container>
		);
	}

	return (
		<Container>
			<View style={styles.container}>
				<SectionList
					sections={sections}
					keyExtractor={(item) => item.id}
					renderItem={renderItem}
					renderSectionHeader={renderSectionHeader}
					ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
					refreshControl={
						<RefreshControl
							refreshing={refreshing}
							onRefresh={handleRefresh}
							tintColor={theme.colors.primary}
						/>
					}
					contentContainerStyle={styles.listContent}
					stickySectionHeadersEnabled={true}
				/>
			</View>
		</Container>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	centerContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: 32,
	},
	sectionHeader: {
		paddingHorizontal: 16,
		paddingTop: 40,
		paddingBottom: 12,
	},
	sectionHeaderText: {
		letterSpacing: 0.5,
	},
	listContent: {
		flexGrow: 1,
	},
	errorText: {
		textAlign: 'center',
		marginBottom: 16,
	},
	retryButton: {
		paddingHorizontal: 24,
		paddingVertical: 12,
		borderRadius: 8,
	},
	retryButtonText: {},
});
