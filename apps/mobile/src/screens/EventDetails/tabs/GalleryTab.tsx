import { useEventDetails } from '../EventDetailsContext';
import { EventStatus } from '@flow/shared';
import { View } from 'react-native';
import UpcomingGalleryView from '../components/Gallery/UpcomingGalleryView';

const GalleryTab = () => {
	const { details, guests } = useEventDetails();

	return (
		<View>
			{details?.status === EventStatus.UPCOMING && <UpcomingGalleryView details={details} guests={guests} />}
		</View>
	);
};
export default GalleryTab;
