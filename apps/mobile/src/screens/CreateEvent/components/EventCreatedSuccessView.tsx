import { StyleSheet } from 'react-native';
import { Icon, Stack, Text } from '@src/components';
import { useTheme } from '@src/theme';
import { FormattedMessage } from 'react-intl';
import messages from '../createEventScreenMessages';
import EventPreviewCard from './EventPreviewCard';
import { LocationPlace } from '@flow/shared';

interface EventCreatedSuccessViewProps {
	title: string;
	eventType: string | null;
	startDate: string | null;
	endDate: string | null;
	locationPlace: LocationPlace | null;
	locationDetails?: string;
}

const EventCreatedSuccessView = ({
	title,
	eventType,
	startDate,
	endDate,
	locationPlace,
	locationDetails,
}: EventCreatedSuccessViewProps) => {
	const { theme } = useTheme();

	return (
		<Stack justify="center" align="center" gap="xl">
			<Icon
				name="party-popper"
				library="material-community"
				size={40}
				circle={{ color: theme.colors.success, size: 60 }}
			/>
			<Stack gap="md">
				<Text size="3xl" weight="semibold" align="center">
					<FormattedMessage {...messages.successTitle} />
				</Text>
				<Text style={[styles.description, { color: theme.colors.textSecondary }]} align="center">
					<FormattedMessage {...messages.successDescription} />
				</Text>
			</Stack>
			<Stack style={styles.cardContainer}>
				<EventPreviewCard
					title={title}
					eventType={eventType}
					startDate={startDate}
					endDate={endDate}
					locationPlace={locationPlace}
					locationDetails={locationDetails}
				/>
			</Stack>
		</Stack>
	);
};

const styles = StyleSheet.create({
	description: {
		// Empty style object for future customization
	},
	cardContainer: {
		width: '100%',
		marginTop: 24,
	},
});

export default EventCreatedSuccessView;
