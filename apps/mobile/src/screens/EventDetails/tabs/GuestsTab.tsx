import { Button, Stack, Text } from '@src/components';
import ChipGroup from '@src/components/ChipGroup';
import Input from '@src/components/Input';
import { useState, useMemo } from 'react';
import { Alert } from 'react-native';
import { useEventDetails } from '../EventDetailsContext';
import GuestList from '../components/Guests/GuestList';
import InvitePeopleModal from '../components/Guests/InvitePeopleModal';
import GuestOptionsModal from '../components/Guests/GuestOptionsModal';
import { InvitationStatus } from '@flow/shared/enums';
import { invitationsService } from '@src/services';
import { formatPhoneForAPI } from '@src/utils';

const GuestsTab = () => {
	const FILTER_OPTIONS = [
		{ label: 'All', value: 'all' },
		{ label: 'Going', value: 'going' },
		{ label: 'Pending', value: 'pending' },
		{ label: 'Declined', value: 'declined' },
	];

	const [filter, setFilter] = useState<string>(FILTER_OPTIONS[0].value);
	const [searchQuery, setSearchQuery] = useState<string>('');
	const [showInviteModal, setShowInviteModal] = useState<boolean>(false);
	const [selectedGuestId, setSelectedGuestId] = useState<string | null>(null);
	const [showGuestOptions, setShowGuestOptions] = useState<boolean>(false);
	const [isInviting, setIsInviting] = useState<boolean>(false);

	const { guests, details, refetch } = useEventDetails();

	const handleInvite = async (selectedGuests: any[]) => {
		if (!details?.id) {
			Alert.alert('Error', 'Event ID not found');
			return;
		}

		setIsInviting(true);

		try {
			// Separate Flow users from device contacts
			const flowUsers: string[] = [];
			const contactPhoneNumbers: string[] = [];

			for (const guest of selectedGuests) {
				if (guest.isFromContacts) {
					const formatted = formatPhoneForAPI(guest.phoneDigits, guest.countryCode);
					if (formatted) {
						contactPhoneNumbers.push(formatted);
					}
				} else {
					flowUsers.push(guest.id);
				}
			}
			// Send invitations
			const response = await invitationsService.sendInvitations(details.id, flowUsers, contactPhoneNumbers);

			if (response.success && response.results) {
				const totalSuccess =
					response.results.registeredUsers.successful + response.results.phoneNumbers.successful;
				const totalFailed = response.results.registeredUsers.failed + response.results.phoneNumbers.failed;

				// Always refetch to update guest list
				await refetch();

				// Handle success/partial success
				if (totalFailed === 0) {
					Alert.alert('Success', `Invited ${totalSuccess} ${totalSuccess === 1 ? 'person' : 'people'}!`, [
						{ text: 'OK', onPress: () => setShowInviteModal(false) },
					]);
				} else {
					Alert.alert('Partial Success', `Invited ${totalSuccess}. ${totalFailed} failed.`, [{ text: 'OK' }]);
				}
			} else {
				Alert.alert('Error', response.error || 'Failed to send invitations');
			}
		} catch (error: any) {
			console.error('Error sending invitations:', error);
			Alert.alert('Error', 'An unexpected error occurred');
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

		// Check if it's the host
		if (selectedGuestId === details?.creator.id && details?.creator) {
			return {
				id: details.creator.id,
				name: details.creator.name,
				profilePhotoUrl: details.creator.profilePhotoUrl,
				invitationStatus: InvitationStatus.ACCEPTED,
				isHost: true,
			};
		}

		// Find in guests list
		const guest = guests?.users.find((g) => g.id === selectedGuestId);
		return guest ? { ...guest, isHost: false } : null;
	}, [selectedGuestId, guests?.users, details?.creator]);
	return (
		<Stack spacing={{ paddingHorizontal: 'xl' }} gap={'xl'}>
			<Stack direction="horizontal" justify="space-between" align="center">
				<Text>{`Guests(${(guests?.totalCount ?? 0) + 1})`}</Text>
				<Button
					icon={{ name: 'add' }}
					iconDirection="left"
					variant="outline"
					size="small"
					onPress={() => setShowInviteModal(true)}
				>
					Invite People
				</Button>
			</Stack>
			<Input
				showLabel={false}
				placeholder="Search guests by name..."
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
			{guests?.users && details?.creator && (
				<Stack spacing={{ paddingTop: 'xl' }}>
					<GuestList
						guests={guests.users}
						host={details.creator}
						filter={filter as 'all' | 'going' | 'pending' | 'declined'}
						searchQuery={searchQuery}
						onGuestOptionsPress={handleGuestOptionsPress}
					/>
				</Stack>
			)}

			<InvitePeopleModal
				visible={showInviteModal}
				onClose={() => setShowInviteModal(false)}
				onInvite={handleInvite}
				loading={isInviting}
			/>

			<GuestOptionsModal visible={showGuestOptions} onClose={handleCloseOptions} guest={selectedGuest} />
		</Stack>
	);
};
export default GuestsTab;
