import { useEventDetails } from '../EventDetailsContext';
import { EventStatus } from '@flow/shared';
import { View } from 'react-native';
import UpcomingGalleryView from '../components/Gallery/UpcomingGalleryView';
import ActiveGalleryView from '../components/Gallery/ActiveGalleryView';

const GalleryTab = () => {
	const { details, guests } = useEventDetails();

	return (
		<View>
			{details?.status === EventStatus.UPCOMING && <UpcomingGalleryView details={details} guests={guests} />}
			{details?.status === EventStatus.ACTIVE && <ActiveGalleryView />}
		</View>
	);
};
export default GalleryTab;
