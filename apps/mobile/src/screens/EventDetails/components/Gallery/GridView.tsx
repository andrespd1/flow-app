import { useMemo } from 'react';
import { View, Pressable, Dimensions, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useIntl, defineMessages } from 'react-intl';
import { GetEventDetailsResponse } from '@flow/shared';
import { useTheme } from '@src/theme';
import { BASE_COLORS } from '@src/theme/colors';
import { Icon, Stack, Text } from '@src/components/base';
import { POV } from '../../hooks/useGalleryNavigation';

const SCOPE = 'flow.screens.EventDetails.GridView';
const GridViewMessages = defineMessages({
	photos: {
		id: `${SCOPE}.photos`,
		defaultMessage: '{count} photos',
	},
	missions: {
		id: `${SCOPE}.missions`,
		defaultMessage: '{count} Missions',
	},
});

interface GridItem {
	id: string;
	submissionId: string;
	submissionIndex: number;
	imageUrl: string;
	pov: POV;
	promptTitle: string;
	submittedBy: {
		name: string;
		profilePictureUrl: string | null;
	};
	submittedAt: string;
}

interface GridViewProps {
	gallery: NonNullable<GetEventDetailsResponse['gallery']>;
	onNavigateToCarousel: (submissionIndex: number, pov: POV) => void;
	onOpenMissions: () => void;
}

const SCREEN_WIDTH = Dimensions.get('window').width;
const GAP = 2;
const NUM_COLUMNS = 3;
const ITEM_SIZE = (SCREEN_WIDTH - GAP * NUM_COLUMNS) / NUM_COLUMNS;
const BOTTOM_PADDING = 80;

const GridView = ({ gallery, onNavigateToCarousel, onOpenMissions }: GridViewProps) => {
	const { theme } = useTheme();
	const intl = useIntl();

	// Flatten submissions into grid items (front, rear, front, rear...)
	const gridItems = useMemo((): GridItem[] => {
		if (!gallery.submissions) return [];

		const items: GridItem[] = [];
		gallery.submissions.forEach((submission, index) => {
			items.push(
				{
					id: `${submission.id}-front`,
					submissionId: submission.id,
					submissionIndex: index,
					imageUrl: submission.frontUrl,
					pov: 'front',
					promptTitle: submission.photoPromptTitle,
					submittedBy: {
						name: submission.submittedBy.name,
						profilePictureUrl: submission.submittedBy.profilePictureUrl,
					},
					submittedAt: submission.submittedAt,
				},
				{
					id: `${submission.id}-rear`,
					submissionId: submission.id,
					submissionIndex: index,
					imageUrl: submission.rearUrl,
					pov: 'rear',
					promptTitle: submission.photoPromptTitle,
					submittedBy: {
						name: submission.submittedBy.name,
						profilePictureUrl: submission.submittedBy.profilePictureUrl,
					},
					submittedAt: submission.submittedAt,
				},
			);
		});

		return items;
	}, [gallery.submissions]);

	const totalPhotos = gridItems.length;
	const totalMissions = gallery.photoPrompts?.length ?? 0;

	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					backgroundColor: theme.colors.background,
					paddingBottom: BOTTOM_PADDING,
				},
				gridContainer: {
					flexDirection: 'row',
					flexWrap: 'wrap',
					gap: GAP,
				},
				itemContainer: {
					width: ITEM_SIZE,
					height: ITEM_SIZE,
				},
				image: {
					width: '100%',
					height: '100%',
					borderRadius: 4,
				},
				countersContainer: {
					position: 'absolute',
					bottom: 16,
					left: 0,
					right: 0,
					flexDirection: 'row',
					justifyContent: 'center',
					alignItems: 'center',
					gap: 12,
				},
				counterItem: {
					paddingHorizontal: 12,
					paddingVertical: 12,
					borderRadius: 16,
					backgroundColor: `${BASE_COLORS.neutral900}E6`, // 90% opacity
				},
			}),
		[theme.colors],
	);

	return (
		<View style={styles.container}>
			<View style={styles.gridContainer}>
				{gridItems.map((item) => (
					<Pressable
						key={item.id}
						style={styles.itemContainer}
						onPress={() => onNavigateToCarousel(item.submissionIndex, item.pov)}
					>
						<Image source={{ uri: item.imageUrl }} style={styles.image} contentFit="cover" />
					</Pressable>
				))}
			</View>

			{/* Bottom Counters */}
			<View style={styles.countersContainer}>
				{/* Photo Counter */}
				<View style={styles.counterItem}>
					<Stack direction="horizontal" align="center" gap="xs">
						<Icon name="images-outline" color={BASE_COLORS.white} />
						<Text style={{ color: BASE_COLORS.white }}>
							{intl.formatMessage(GridViewMessages.photos, { count: totalPhotos })}
						</Text>
					</Stack>
				</View>

				{/* Missions Counter */}
				<Pressable
					style={[styles.counterItem, { borderWidth: 1, borderColor: theme.colors.primary }]}
					onPress={onOpenMissions}
				>
					<Stack direction="horizontal" align="center" gap="xs">
						<Icon name="route" color={BASE_COLORS.white} library="material" />
						<Text style={{ color: BASE_COLORS.white }}>
							{intl.formatMessage(GridViewMessages.missions, { count: totalMissions })}
						</Text>
					</Stack>
				</Pressable>
			</View>
		</View>
	);
};

export default GridView;
