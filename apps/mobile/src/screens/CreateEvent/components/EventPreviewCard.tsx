import { View, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon, LoadingDots, Stack, Text } from '@src/components';
import { useTheme } from '@src/theme';
import { formatEventDateRange, formatEventLocation } from '../createEventScreenUtils';
import { LocationPlace } from '@flow/shared';

interface EventPreviewCardProps {
	title: string;
	eventType: string | null;
	startDateUtc: string | null;
	endDateUtc: string | null;
	locationPlace: LocationPlace | null;
	locationDetails?: string;
	isClassifying?: boolean;
	showEditButtons?: boolean;
	onEditTitle?: () => void;
	onEditDate?: () => void;
	onEditLocation?: () => void;
	onEditEventType?: () => void;
}

interface EditButtonProps {
	onPress?: () => void;
	showEditButtons: boolean;
	editButtonColor: string;
	iconColor: string;
}

const EditButton = ({ onPress, showEditButtons, editButtonColor, iconColor }: EditButtonProps) => {
	if (!showEditButtons || !onPress) return null;

	return (
		<Pressable onPress={onPress} style={[styles.editButton, { backgroundColor: editButtonColor }]}>
			<Icon name="pencil" size="xs" color={iconColor} />
		</Pressable>
	);
};

const EventPreviewCard = ({
	title,
	eventType,
	startDateUtc,
	endDateUtc,
	locationPlace,
	locationDetails,
	isClassifying = false,
	showEditButtons = false,
	onEditTitle,
	onEditDate,
	onEditLocation,
	onEditEventType,
}: EventPreviewCardProps) => {
	const { theme } = useTheme();

	const editButtonColor = theme.colors.createEvent.eventCardEdit;
	const iconColor = theme.colors.textOnBackground;

	const renderBadgeContent = () => {
		if (isClassifying) {
			return <LoadingDots size={4} />;
		}
		if (eventType) {
			return (
				<Text weight="bold" size="sm">
					{eventType.toUpperCase()}
				</Text>
			);
		}
		return <View style={styles.badgeSkeleton} />;
	};

	return (
		<LinearGradient
			colors={theme.colors.createEvent.eventCardGradient}
			style={styles.gradient}
			start={{ x: 1, y: 0 }}
			end={{ x: 0, y: 1 }}
		>
			<Stack align="start" gap="lg">
				<Stack direction="horizontal" gap="xs" align="center">
					<View style={[styles.eventTypeBadge, { backgroundColor: theme.colors.eventsCarousel.typeBadgeBg }]}>
						{renderBadgeContent()}
					</View>
					<EditButton
						onPress={onEditEventType}
						showEditButtons={showEditButtons}
						editButtonColor={editButtonColor}
						iconColor={iconColor}
					/>
				</Stack>
				<Stack gap="xs" direction="horizontal" align="center">
					<Text size="4xl" weight="semibold" numberOfLines={1} style={{ flexShrink: 1 }}>
						{title}
					</Text>
					<EditButton
						onPress={onEditTitle}
						showEditButtons={showEditButtons}
						editButtonColor={editButtonColor}
						iconColor={iconColor}
					/>
				</Stack>
				{startDateUtc && endDateUtc && (
					<Stack direction="horizontal" gap="xs" align="center">
						<Icon size="sm" name="time-outline" />
						<Text size="md" weight="bold" numberOfLines={1} style={{ flexShrink: 1 }}>
							{formatEventDateRange(startDateUtc, endDateUtc)}
						</Text>
						<EditButton
							onPress={onEditDate}
							showEditButtons={showEditButtons}
							editButtonColor={editButtonColor}
							iconColor={iconColor}
						/>
					</Stack>
				)}
				<Stack direction="horizontal" gap="xs" align="center">
					<Icon size="sm" name="pin-outline" />
					<Text size="md" weight="bold" numberOfLines={1} style={{ flexShrink: 1 }}>
						{formatEventLocation(locationPlace?.displayName || '', locationDetails)}
					</Text>
					<EditButton
						onPress={onEditLocation}
						showEditButtons={showEditButtons}
						editButtonColor={editButtonColor}
						iconColor={iconColor}
					/>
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
		overflow: 'hidden',
	},
	eventTypeBadge: {
		paddingVertical: 6,
		paddingHorizontal: 8,
		borderRadius: 12,
	},
	editButton: {
		borderRadius: 10,
		paddingHorizontal: 8,
		paddingVertical: 4,
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
	},
	badgeSkeleton: {
		width: 60,
		height: 16,
		backgroundColor: '#E0E0E0',
		borderRadius: 4,
		opacity: 0.4,
	},
});

export default EventPreviewCard;
