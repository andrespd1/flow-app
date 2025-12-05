import { useEventDetails } from '../EventDetailsContext';
import { EventStatus } from '@flow/shared';
import { View } from 'react-native';
import UpcomingGalleryView from '../components/Gallery/UpcomingGalleryView';
import ActiveGalleryView from '../components/Gallery/ActiveGalleryView';
import { useAuth } from '@src/contexts/AuthContext';

const GalleryTab = () => {
	const { details, guests, gallery } = useEventDetails();
	const { user } = useAuth();

	return (
		<View>
			{details?.status === EventStatus.UPCOMING && <UpcomingGalleryView details={details} guests={guests} />}
			{details?.status === EventStatus.ACTIVE && gallery && (
				<ActiveGalleryView gallery={gallery} currentUserId={user?.id} />
			)}
		</View>
	);
};
export default GalleryTab;
