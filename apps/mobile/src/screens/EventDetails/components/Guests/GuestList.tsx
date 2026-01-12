import { InvitationStatus } from '@flow/shared/enums';
import { User } from '@flow/shared/entities';
import { FlatList, ListRenderItem } from 'react-native';
import GuestItem from './GuestItem';

type Guest = Pick<User, 'id' | 'name' | 'profilePhotoUrl' | 'phoneNumber'> & {
	invitationStatus: InvitationStatus;
};

type FilterValue = 'all' | 'going' | 'pending' | 'declined';

interface GuestListProps {
	guests: Guest[];
	filter: FilterValue;
	searchQuery?: string;
	onGuestOptionsPress?: (guestId: string) => void;
	showOptions?: boolean;
}

const GuestList = ({ guests, filter, searchQuery, onGuestOptionsPress, showOptions }: GuestListProps) => {
	const filterGuests = (participants: Guest[]): Guest[] => {
		let filtered;
		switch (filter) {
			case 'going':
				filtered = participants.filter(
					(guest) =>
						guest.invitationStatus === InvitationStatus.ACCEPTED ||
						guest.invitationStatus === InvitationStatus.HOST,
				);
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

	const filteredGuests = filterGuests(guests);

	const renderItem: ListRenderItem<Guest> = ({ item }) => {
		const isHost = item.invitationStatus === InvitationStatus.HOST;
		return (
			<GuestItem
				name={item.name || item.phoneNumber}
				profilePhotoUrl={item.profilePhotoUrl}
				isHost={isHost}
				invitationStatus={item.invitationStatus}
				onOptionsPress={onGuestOptionsPress && showOptions ? () => onGuestOptionsPress(item.id) : undefined}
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
