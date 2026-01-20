import { Button, Stack, Text } from '@src/components';
import ChipGroup from '@src/components/ChipGroup';
import Input from '@src/components/Input';
import { useState, useMemo, useEffect } from 'react';
import { Alert } from 'react-native';
import { useEventDetails } from '../EventDetailsContext';
import GuestList from '../components/Guests/GuestList';
import InvitePeopleModal from '../components/Guests/InvitePeopleModal';
import GuestOptionsModal from '../components/Guests/GuestOptionsModal';
import { InvitationStatus } from '@flow/shared/enums';
import { invitationsService, analyticsService } from '@src/services';
import { formatPhoneForAPI } from '@src/utils';
import { useAuth } from '@src/contexts/AuthContext';
import { useIntl } from 'react-intl';
import eventDetailsMessages from '../eventDetailsMessage';

const GuestsTab = () => {
	const intl = useIntl();

	const FILTER_OPTIONS = [
		{ label: intl.formatMessage(eventDetailsMessages.guestsTab.filterAll), value: 'all' },
		{ label: intl.formatMessage(eventDetailsMessages.guestsTab.filterGoing), value: 'going' },
		{ label: intl.formatMessage(eventDetailsMessages.guestsTab.filterPending), value: 'pending' },
		{ label: intl.formatMessage(eventDetailsMessages.guestsTab.filterDeclined), value: 'declined' },
	];

	const [filter, setFilter] = useState<string>(FILTER_OPTIONS[0].value);
	const [searchQuery, setSearchQuery] = useState<string>('');
	const [selectedGuestId, setSelectedGuestId] = useState<string | null>(null);
	const [showGuestOptions, setShowGuestOptions] = useState<boolean>(false);
	const [isInviting, setIsInviting] = useState<boolean>(false);
	const [isHost, setIsHost] = useState<boolean>(false);

	const { guests, details, refetch, openInviteModal, setOpenInviteModal } = useEventDetails();
	const { user } = useAuth();

	const handleInvite = async (selectedGuests: any[]) => {
		if (!details?.id) {
			Alert.alert(
				intl.formatMessage(eventDetailsMessages.guestsTab.errorTitle),
				intl.formatMessage(eventDetailsMessages.guestsTab.eventIdNotFound),
			);
			return;
		}

		setIsInviting(true);

		try {
			// Separate Flow users from device contacts
			const registeredUsers: string[] = [];
			const contactPhoneNumbers: string[] = [];

			for (const guest of selectedGuests) {
				if (guest.isFromContacts) {
					const formatted = formatPhoneForAPI(guest.phoneDigits, guest.countryCode);
					if (formatted) {
						contactPhoneNumbers.push(formatted);
					}
				} else {
					registeredUsers.push(guest.id);
				}
			}
			// Send invitations
			const response = await invitationsService.sendInvitations(
				details.id,
				registeredUsers,
				contactPhoneNumbers,
			);

			if (response.success && response.results) {
				const totalSuccess =
					response.results.registeredUsers.successful + response.results.phoneNumbers.successful;
				const totalFailed = response.results.registeredUsers.failed + response.results.phoneNumbers.failed;

				// Track invitation sends
				if (totalSuccess > 0) {
					// Determine recipient type based on invitation distribution
					let recipientType: 'user_id' | 'phone_number' | 'mixed';
					if (registeredUsers.length > 0 && contactPhoneNumbers.length > 0) {
						recipientType = 'mixed';
					} else if (registeredUsers.length > 0) {
						recipientType = 'user_id';
					} else {
						recipientType = 'phone_number';
					}

					analyticsService.track('invitation_sent', {
						event_id: details.id,
						recipient_count: totalSuccess,
						recipient_type: recipientType,
					});
				}

				// Track invitation failures
				if (totalFailed > 0) {
					analyticsService.track('invitation_failed', {
						event_id: details.id,
						error_type: 'partial_failure',
					});
				}

				// Always refetch to update guest list
				await refetch();

				// Handle success/partial success
				if (totalFailed === 0) {
					const message =
						totalSuccess === 1
							? eventDetailsMessages.guestsTab.invitedPerson
							: eventDetailsMessages.guestsTab.invitedPeople;
					Alert.alert(
						intl.formatMessage(eventDetailsMessages.guestsTab.successTitle),
						intl.formatMessage(message, { count: totalSuccess }),
						[
							{
								text: intl.formatMessage(eventDetailsMessages.guestsTab.okButton),
								onPress: () => setOpenInviteModal(false),
							},
						],
					);
				} else {
					Alert.alert(
						intl.formatMessage(eventDetailsMessages.guestsTab.partialSuccessTitle),
						intl.formatMessage(eventDetailsMessages.guestsTab.partialSuccessMessage, {
							successful: totalSuccess,
							failed: totalFailed,
						}),
						[{ text: intl.formatMessage(eventDetailsMessages.guestsTab.okButton) }],
					);
				}
			} else {
				// Track complete failure
				analyticsService.track('invitation_failed', {
					event_id: details.id,
					error_type: response.error || 'unknown_error',
				});

				Alert.alert(
					intl.formatMessage(eventDetailsMessages.guestsTab.errorTitle),
					response.error || intl.formatMessage(eventDetailsMessages.guestsTab.invitationsFailed),
				);
			}
		} catch (error: any) {
			console.error('Error sending invitations:', error);

			// Track invitation failure
			analyticsService.track('invitation_failed', {
				event_id: details.id,
				error_type: 'network_error',
			});

			Alert.alert(
				intl.formatMessage(eventDetailsMessages.guestsTab.errorTitle),
				intl.formatMessage(eventDetailsMessages.guestsTab.unexpectedError),
			);
		} finally {
			setIsInviting(false);
		}
	};

	const handleGuestOptionsPress = (guestId: string) => {
		setSelectedGuestId(guestId);
		setShowGuestOptions(true);
	};

	const handleCloseOptions = () => {
		setShowGuestOptions(false);
		setSelectedGuestId(null);
	};

	const selectedGuest = useMemo(() => {
		if (!selectedGuestId) return null;

		const guest = guests?.users.find((g) => g.id === selectedGuestId);
		if (guest) {
			return {
				...guest,
				isHost: guest.invitationStatus === InvitationStatus.HOST,
			};
		}

		return null;
	}, [selectedGuestId, guests?.users]);

	useEffect(() => {
		setIsHost(details?.creator.id === user?.id);
	}, [user, details]);

	const isEventCompleted = details?.status === 'COMPLETED';

	return (
		<Stack spacing={{ paddingHorizontal: 'xl' }} gap={'xl'}>
			<Stack direction="horizontal" justify="space-between" align="center">
				<Text>
					{intl.formatMessage(eventDetailsMessages.guestsTab.guestsCount, { count: guests?.totalCount ?? 0 })}
				</Text>
				{isHost && !isEventCompleted && (
					<Button
						icon={{ name: 'add' }}
						iconDirection="left"
						variant="outline"
						size="small"
						onPress={() => setOpenInviteModal(true)}
					>
						{intl.formatMessage(eventDetailsMessages.guestsTab.invitePeople)}
					</Button>
				)}
			</Stack>
			<Input
				showLabel={false}
				placeholder={intl.formatMessage(eventDetailsMessages.guestsTab.searchPlaceholder)}
				value={searchQuery}
				onChangeText={setSearchQuery}
				leftIcon={{ name: 'search', library: 'feather' }}
			/>
			<ChipGroup
				options={FILTER_OPTIONS}
				mode="single"
				value={filter}
				onChange={(value) => setFilter(value as string)}
				justify="center"
			/>
			{guests?.users && (
				<Stack spacing={{ paddingTop: 'xl' }}>
					<GuestList
						guests={guests.users}
						filter={filter as 'all' | 'going' | 'pending' | 'declined'}
						searchQuery={searchQuery}
						onGuestOptionsPress={handleGuestOptionsPress}
						showOptions={isHost}
					/>
				</Stack>
			)}

			<InvitePeopleModal
				visible={openInviteModal}
				onClose={() => setOpenInviteModal(false)}
				onInvite={handleInvite}
				loading={isInviting}
			/>

			<GuestOptionsModal visible={showGuestOptions} onClose={handleCloseOptions} guest={selectedGuest} />
		</Stack>
	);
};
export default GuestsTab;
