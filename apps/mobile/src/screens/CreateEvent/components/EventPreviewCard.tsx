import { View, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon, LoadingDots, Stack, Text } from '@src/components';
import { useTheme } from '@src/theme';
import { formatEventDateRange, formatEventLocation } from '../createEventScreenUtils';

interface EventPreviewCardProps {
	title: string;
	eventType: string | null;
	startDate: string | null;
	endDate: string | null;
	locationName: string;
	locationDetails?: string;
	isClassifying?: boolean;
	showEditButtons?: boolean;
	onEditTitle?: () => void;
	onEditDate?: () => void;
	onEditLocation?: () => void;
}

const EventPreviewCard = ({
	title,
	eventType,
	startDate,
	endDate,
	locationName,
	locationDetails,
	isClassifying = false,
	showEditButtons = false,
	onEditTitle,
	onEditDate,
	onEditLocation,
}: EventPreviewCardProps) => {
	const { theme } = useTheme();

	const EditButton = ({ onPress }: { onPress?: () => void }) => {
		if (!showEditButtons || !onPress) return null;

		return (
			<Pressable onPress={onPress}>
				<Icon
					name="pencil"
					size={10}
					circle={{ size: 'md', color: theme.colors.createEvent.eventCardEdit }}
				/>
			</Pressable>
		);
	};

	return (
		<LinearGradient
			colors={theme.colors.createEvent.eventCardGradient}
			style={styles.gradient}
			start={{ x: 1, y: 0 }}
			end={{ x: 0, y: 1 }}
		>
			<Stack align="start" gap="lg">
				{(isClassifying || eventType) && (
					<View
						style={[
							styles.eventTypeBadge,
							{ backgroundColor: theme.colors.eventsCarousel.typeBadgeBg },
						]}
					>
						{isClassifying ? (
							<LoadingDots size={4} />
						) : (
							<Text weight="bold" size="sm">
								{eventType?.toUpperCase()}
							</Text>
						)}
					</View>
				)}
				<Stack gap="xs" direction="horizontal" align="center">
					<Text size="4xl" weight="semibold" numberOfLines={1}>
						{title}
					</Text>
					<EditButton onPress={onEditTitle} />
				</Stack>
				{startDate && endDate && (
					<Stack direction="horizontal" gap="xs" align="center">
						<Icon size="sm" name="time-outline" />
						<Text size="md" weight="bold">
							{formatEventDateRange(startDate, endDate)}
						</Text>
						<EditButton onPress={onEditDate} />
					</Stack>
				)}
				<Stack direction="horizontal" gap="xs" align="center">
					<Icon size="sm" name="pin-outline" />
					<Text size="md" weight="bold">
						{formatEventLocation(locationName, locationDetails)}
					</Text>
					<EditButton onPress={onEditLocation} />
				</Stack>
			</Stack>
		</LinearGradient>
	);
};

const styles = StyleSheet.create({
	gradient: {
		borderRadius: 12,
		padding: 12,
		justifyContent: 'center',
		gap: 6,
		marginRight: 12,
		width: '100%',
	},
	eventTypeBadge: {
		paddingVertical: 6,
		paddingHorizontal: 8,
		borderRadius: 12,
	},
});

export default EventPreviewCard;
