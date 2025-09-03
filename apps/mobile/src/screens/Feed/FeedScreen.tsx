import { Container } from '@src/components';
import UpcomingEventsCarousel from '@src/components/UpcomingEventsCarousel';
const FeedScreen = () => {
	return (
		<Container layout={{ flex: 1 }}>
			<UpcomingEventsCarousel />
		</Container>
	);
};
export default FeedScreen;
