import { InvitationStatus } from '@flow/shared/enums';
import { User } from '@flow/shared/entities';
import { FlatList, ListRenderItem } from 'react-native';
import GuestItem from './GuestItem';

type Guest = Pick<User, 'id' | 'name' | 'profilePhotoUrl' | 'phoneNumber'> & {
	invitationStatus: InvitationStatus;
};

type Host = Pick<User, 'id' | 'name' | 'profilePhotoUrl'>;

type FilterValue = 'all' | 'going' | 'pending' | 'declined';

interface GuestListProps {
	guests: Guest[];
	host: Host;
	filter: FilterValue;
	searchQuery?: string;
	onGuestOptionsPress?: (guestId: string) => void;
}

const GuestList = ({ guests, host, filter, searchQuery, onGuestOptionsPress }: GuestListProps) => {
	// Combine host and guests into a single list
	const allParticipants: Guest[] = [
		{
			id: host.id,
			name: host.name,
			profilePhotoUrl: host.profilePhotoUrl,
			invitationStatus: InvitationStatus.ACCEPTED,
			phoneNumber: '',
		},
		...guests,
	];

	const filterGuests = (participants: Guest[]): Guest[] => {
		let filtered;
		switch (filter) {
			case 'going':
				filtered = participants.filter((guest) => guest.invitationStatus === InvitationStatus.ACCEPTED);
				break;
			case 'pending':
				filtered = participants.filter((guest) => guest.invitationStatus === InvitationStatus.PENDING);
				break;
			case 'declined':
				filtered = participants.filter((guest) => guest.invitationStatus === InvitationStatus.DECLINED);
				break;
			case 'all':
			default:
				filtered = participants;
		}

		if (searchQuery && searchQuery.trim() !== '') {
			const query = searchQuery.toLowerCase().trim();
			filtered = filtered.filter((guest) => guest.name.toLowerCase().includes(query));
		}

		return filtered;
	};

	const filteredGuests = filterGuests(allParticipants);

	const renderItem: ListRenderItem<Guest> = ({ item }) => {
		const isHost = item.id === host.id;
		console.log(item);
		return (
			<GuestItem
				name={item.name || item.phoneNumber}
				profilePhotoUrl={item.profilePhotoUrl}
				isHost={isHost}
				invitationStatus={item.invitationStatus}
				onOptionsPress={onGuestOptionsPress ? () => onGuestOptionsPress(item.id) : undefined}
			/>
		);
	};

	return (
		<FlatList
			data={filteredGuests}
			renderItem={renderItem}
			keyExtractor={(item) => item.id}
			scrollEnabled={false}
		/>
	);
};

export default GuestList;
