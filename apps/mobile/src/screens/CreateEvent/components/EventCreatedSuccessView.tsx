import { StyleSheet } from 'react-native';
import { BottomSheet, Button, Icon, Stack, Text } from '@src/components';
import { useTheme } from '@src/theme';
import { FormattedMessage, useIntl } from 'react-intl';
import messages from '../createEventScreenMessages';
import EventPreviewCard from './EventPreviewCard';
import { LocationPlace } from '@flow/shared';
import { useCallback, useEffect, useState } from 'react';
import { useNotificationContext } from '@src/contexts/NotificationContext';

interface EventCreatedSuccessViewProps {
	title: string;
	eventType: string | null;
	startDateUtc: string | null;
	endDateUtc: string | null;
	locationPlace: LocationPlace | null;
	locationDetails?: string;
}

const EventCreatedSuccessView = ({
	title,
	eventType,
	startDateUtc,
	endDateUtc,
	locationPlace,
	locationDetails,
}: EventCreatedSuccessViewProps) => {
	const { theme } = useTheme();
	const intl = useIntl();
	const { pushPermissionStatus, requestPushPermission } = useNotificationContext();

	const [showPermissionsModal, setShowPermissionsModal] = useState(false);

	// Check if we should show the permission modal
	useEffect(() => {
		if (pushPermissionStatus && !pushPermissionStatus.granted && pushPermissionStatus.canAskAgain) {
			setShowPermissionsModal(true);
		}
	}, [pushPermissionStatus]);

	const handleEnableNotifications = useCallback(async () => {
		const result = await requestPushPermission();
		if (result.granted) {
			console.log('Push token:', result.token);
		}
		setShowPermissionsModal(false);
	}, [requestPushPermission]);

	const handleNotNow = useCallback(() => {
		setShowPermissionsModal(false);
	}, []);

	return (
		<>
			<BottomSheet
				visible={showPermissionsModal}
				onClose={handleNotNow}
				icon={{ name: 'notifications' }}
				title={intl.formatMessage(messages.notificationPermissionTitle)}
				description={intl.formatMessage(messages.notificationPermissionDescription)}
				minHeight={0.45}
			>
				<Stack justify="center" align="center" spacing={{ marginTop: '2xl' }}>
					<Button onPress={handleEnableNotifications}>
						{intl.formatMessage(messages.enableNotifications)}
					</Button>
					<Button variant="secondary" onPress={handleNotNow}>
						{intl.formatMessage(messages.notNow)}
					</Button>
				</Stack>
			</BottomSheet>
			<Stack justify="center" align="center" gap="xl">
				<Icon
					name="party-popper"
					library="material-community"
					size={40}
					circle={{ color: theme.colors.success, size: 60 }}
				/>
				<Stack gap="md">
					<Text size="3xl" weight="semibold" align="center">
						<FormattedMessage {...messages.successTitle} />
					</Text>
					<Text style={[styles.description, { color: theme.colors.textSecondary }]} align="center">
						<FormattedMessage {...messages.successDescription} />
					</Text>
				</Stack>
				<Stack style={styles.cardContainer}>
					<EventPreviewCard
						title={title}
						eventType={eventType}
						startDateUtc={startDateUtc}
						endDateUtc={endDateUtc}
						locationPlace={locationPlace}
						locationDetails={locationDetails}
					/>
				</Stack>
			</Stack>
		</>
	);
};

const styles = StyleSheet.create({
	description: {
		// Empty style object for future customization
	},
	cardContainer: {
		width: '100%',
		marginTop: 24,
	},
});

export default EventCreatedSuccessView;
