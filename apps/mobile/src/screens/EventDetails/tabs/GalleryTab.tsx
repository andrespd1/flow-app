import { useMemo } from 'react';
import { useEventDetails } from '../EventDetailsContext';
import { EventStatus, InvitationStatus } from '@flow/shared';
import { View } from 'react-native';
import UpcomingGalleryView from '../components/Gallery/UpcomingGalleryView';
import ActiveGalleryView from '../components/Gallery/ActiveGalleryView';
import InvitationManagementView from '../components/Gallery/InvitationManagementView';
import { useAuth } from '@src/contexts/AuthContext';

const GalleryTab = () => {
	const { details, guests, gallery } = useEventDetails();
	const { user: currentUser } = useAuth();
 
	const currentUserGuest = useMemo(() => {
		if (!guests?.users || !currentUser?.id) return null;
		return guests.users.find((guest) => guest.id === currentUser.id);
	}, [guests?.users, currentUser?.id]);

	const isPendingInvitation = currentUserGuest?.invitationStatus === InvitationStatus.PENDING;

	return (
		<View>
			{isPendingInvitation && currentUserGuest ? (
				<InvitationManagementView invitationId={currentUserGuest.invitationId} />
			) : (
				<>
					{details?.status === EventStatus.UPCOMING && <UpcomingGalleryView details={details} guests={guests} />}
					{details?.status === EventStatus.ACTIVE && gallery && (
						<ActiveGalleryView gallery={gallery} currentUserId={currentUser?.id} />
					)}
				</>
			)}
		</View>
	);
};
export default GalleryTab;
