import { useState, useCallback, useMemo } from 'react';
import { StyleSheet, Alert, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaskedView from '@react-native-masked-view/masked-view';
import { Button, Stack, Text, Icon } from '@src/components';
import BottomSheet from '@src/components/BottomSheet';
import { useTheme } from '@src/theme';
import { useIntl, FormattedMessage } from 'react-intl';
import { invitationsService, analyticsService } from '@src/services';
import { useEventDetails } from '../../EventDetailsContext';
import { useAuth } from '@src/contexts/AuthContext';
import { DEFAULT_PROFILE_PICTURE_URL } from '@src/constants/defaults';
import messages from './InvitationManagementViewMessages';
import LocationCard from './components/LocationCard';
import PeopleReadyCard from './components/PeopleReadyCard';

interface InvitationManagementViewProps {
	invitationId: string;
}

const InvitationManagementView = ({ invitationId }: InvitationManagementViewProps) => {
	const { theme } = useTheme();
	const intl = useIntl();
	const { details, guests, refetch } = useEventDetails();
	const { user: currentUser } = useAuth();

	const [isAccepting, setIsAccepting] = useState(false);
	const [isDeclining, setIsDeclining] = useState(false);
	const [isDeclineModalVisible, setIsDeclineModalVisible] = useState(false);

	const guestProfilePictures = useMemo(() => {
		if (!guests?.users) return [];

		return guests.users
			.filter((user) => user.id !== currentUser?.id)
			.map((user) => user.profilePhotoUrl)
			.filter(Boolean) as string[];
	}, [guests?.users, currentUser?.id]);

	const peopleReadyMessage = useMemo(() => {
		const guestCount = guests?.totalCount ?? 0;
		if (guestCount === 0) {
			return intl.formatMessage(messages.peopleReadyCountZero);
		} else if (guestCount === 1) {
			return intl.formatMessage(messages.peopleReadyCountSingular);
		} else {
			return intl.formatMessage(messages.peopleReadyCountPlural, {
				count: guestCount,
			});
		}
	}, [guests?.totalCount, intl]);

	const locationName = details?.locationPlace?.displayName ?? intl.formatMessage(messages.locationNotAvailable);

	const handleAccept = useCallback(async () => {
		try {
			setIsAccepting(true);

			const response = await invitationsService.respondToInvitation(invitationId, 'accept');

			if (response.success) {
				// Track RSVP response
				if (details?.id) {
					analyticsService.track('event_rsvp_responded', {
						event_id: details.id,
						response_type: 'accept',
					});
				}

				await refetch();
				Alert.alert(
					intl.formatMessage(messages.acceptSuccessTitle),
					intl.formatMessage(messages.acceptSuccessMessage),
				);
			} else {
				Alert.alert(
					intl.formatMessage(messages.errorTitle),
					response.error || intl.formatMessage(messages.acceptErrorMessage),
				);
			}
		} catch (error) {
			Alert.alert(intl.formatMessage(messages.errorTitle), intl.formatMessage(messages.acceptErrorMessage));
		} finally {
			setIsAccepting(false);
		}
	}, [invitationId, refetch, intl, details?.id]);

	const handleDeclinePress = useCallback(() => {
		setIsDeclineModalVisible(true);
	}, []);

	const handleDeclineConfirm = useCallback(async () => {
		try {
			setIsDeclining(true);

			const response = await invitationsService.respondToInvitation(invitationId, 'decline');

			if (response.success) {
				// Track RSVP response
				if (details?.id) {
					analyticsService.track('event_rsvp_responded', {
						event_id: details.id,
						response_type: 'decline',
					});
				}

				setIsDeclineModalVisible(false);
				await refetch();
				Alert.alert(
					intl.formatMessage(messages.declineSuccessTitle),
					intl.formatMessage(messages.declineSuccessMessage),
				);
			} else {
				Alert.alert(
					intl.formatMessage(messages.errorTitle),
					response.error || intl.formatMessage(messages.declineErrorMessage),
				);
			}
		} catch (error) {
			Alert.alert(intl.formatMessage(messages.errorTitle), intl.formatMessage(messages.declineErrorMessage));
		} finally {
			setIsDeclining(false);
		}
	}, [invitationId, refetch, intl, details?.id]);

	const handleDeclineCancel = useCallback(() => {
		setIsDeclineModalVisible(false);
	}, []);

	const styles = StyleSheet.create({
		cardContainer: {
			backgroundColor: theme.colors.galleryTab.itemBackground,
			borderRadius: 12,
			borderWidth: 1,
			borderColor: theme.colors.galleryTab.itemBorder,
		},
		hostAvatar: {
			width: 24,
			height: 24,
			borderRadius: 12,
		},
		acceptButton: {
			width: 285,
			height: 44,
			backgroundColor: theme.colors.invitationManagement.acceptButtonBackground,
		},
	});

	return (
		<Stack justify="center" align="center" gap="lg" spacing={{ paddingTop: 'lg', padding: 'xl' }}>
			<MaskedView
				maskElement={
					<Stack direction="horizontal" align="center" gap="xs" style={{ backgroundColor: 'transparent' }}>
						<Icon name="mail-outline" size={18} color="white" />
						<Text size="md" weight="semibold" style={{ backgroundColor: 'transparent' }}>
							<FormattedMessage {...messages.title} />
						</Text>
					</Stack>
				}
			>
				<LinearGradient
					colors={theme.colors.invitationManagement.invitedTextGradient}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
				>
					<Stack direction="horizontal" align="center" gap="xs">
						<Icon name="mail-outline" size={18} color="transparent" />
						<Text size="md" weight="semibold" style={{ opacity: 0 }}>
							<FormattedMessage {...messages.title} />
						</Text>
					</Stack>
				</LinearGradient>
			</MaskedView>

			<Text size="5xl" weight="bold" style={{ color: theme.colors.invitationManagement.titleText, textAlign: 'center' }}>
				<FormattedMessage {...messages.subtitle} />
			</Text>

			<Text size="md" weight="regular" style={{ color: theme.colors.textSecondary, textAlign: 'center' }}>
				<FormattedMessage {...messages.description} />
			</Text>

			<Stack spacing={{ paddingTop: 'lg' }} gap={'lg'} style={{ width: '100%' }}>
				{details?.creator && (
					<Stack
						direction="horizontal"
						align="center"
						justify="center"
						gap={'sm'}
					>
						<Text size="md" weight="regular" style={{ color: theme.colors.galleryTab.tertiary }}>
							<FormattedMessage {...messages.hostedBy} />
						</Text>
						<Image
							source={{ uri: details.creator.profilePhotoUrl || DEFAULT_PROFILE_PICTURE_URL }}
							style={styles.hostAvatar}
						/>
						<Text size="md" weight="bold" style={{ color: theme.colors.galleryTab.secondary }} numberOfLines={1}>
							{details.creator.name}
						</Text>
					</Stack>
				)}

				<LocationCard locationName={locationName} />

				<PeopleReadyCard guestProfilePictures={guestProfilePictures} peopleReadyMessage={peopleReadyMessage} />

				<Stack gap={'3xl'} spacing={{ paddingTop: '3xl', paddingHorizontal: 'lg' }} align="center">
					<Button
						onPress={handleAccept}
						loading={isAccepting}
						disabled={isAccepting || isDeclining}
						style={styles.acceptButton}
						icon={{ name: 'checkmark' }}
						iconDirection="right"
					>
						<FormattedMessage {...messages.acceptButton} />
					</Button>

					<Stack gap={'3xl'} align="center">
						<Button
							variant="secondary"
							size="default"
							onPress={handleDeclinePress}
							disabled={isAccepting || isDeclining}
						>
							<FormattedMessage {...messages.declineButton} />
						</Button>

						<Text size="base" weight="medium" style={{ color: theme.colors.textDisabled, textAlign: 'center' }}>
							<FormattedMessage {...messages.canLeaveAnytime} />
						</Text>
					</Stack>
				</Stack>
			</Stack>

			<BottomSheet
				visible={isDeclineModalVisible}
				onClose={handleDeclineCancel}
				title={intl.formatMessage(messages.declineModalTitle)}
				description={intl.formatMessage(messages.declineModalDescription)}
				icon={{ name: 'warning-outline' }}
				minHeight={0.4}
				maxHeight={0.5}
				isExpandable={false}
			>
				<Stack direction="horizontal" gap="md" spacing={{ paddingBottom: 'lg' }} style={{ paddingTop: 64 }}>
					<Button
						variant="danger"
						onPress={handleDeclineConfirm}
						disabled={isDeclining}
						loading={isDeclining}
						style={{ flex: 1 }}
					>
						<FormattedMessage {...messages.declineModalConfirm} />
					</Button>

					<Button onPress={handleDeclineCancel} variant="outline" disabled={isDeclining} style={{ flex: 1 }}>
						<FormattedMessage {...messages.declineModalCancel} />
					</Button>
				</Stack>
			</BottomSheet>
		</Stack>
	);
};

export default InvitationManagementView;
