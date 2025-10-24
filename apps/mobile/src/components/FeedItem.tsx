import { Image, StyleSheet } from 'react-native';
import { defineMessages, FormattedMessage } from 'react-intl';
import { Icon, Stack, Text } from './base';
import ImageCarousel, { ImageItem } from './ImageCarousel';
import { useTheme } from '@src/theme';
import { formatRelativeTime } from '@utils/dateUtils';

// Types and Interfaces
interface FeedItemUser {
	name: string;
	profilePictureUrl: string;
}

interface FeedItemData {
	title: string;
	finalizedAtUtc: string;
	locationPlace: {
		displayName: string;
	};
	participantsCount: number;
	pictures: Array<ImageItem>;
	user: FeedItemUser;
}

interface FeedItemProps {
	data: {
		item: FeedItemData;
	};
}

// Constants
const SCOPE = 'flow.components.FeedItem';
const messages = defineMessages({
	picturesCount: {
		id: `${SCOPE}.picturesCount`,
		defaultMessage: '{count} photos',
	},
	participants: {
		id: `${SCOPE}.participants`,
		defaultMessage: '{count} participants',
	},
	seeAll: {
		id: `${SCOPE}.seeAll`,
		defaultMessage: 'See all',
	},
});

const FeedItem = ({ data: { item } }: FeedItemProps) => {
	const { theme } = useTheme();

	// Extract only essential repeated styles
	const styles = StyleSheet.create({
		container: {
			borderRadius: 12,
			backgroundColor: theme.colors.feedItem.background,
			width: '100%',
		},
		userAvatar: {
			height: 24,
			width: 24,
			borderRadius: 12,
			resizeMode: 'cover' as const,
		},
		footerSection: {
			maxWidth: 180,
			borderRightWidth: 1,
			borderColor: theme.colors.feedItem.footerSeparator,
		},
		footerText: {
			color: theme.colors.feedItem.footerElements,
		},
		locationText: {
			flexShrink: 1,
			color: theme.colors.feedItem.footerElements,
		},
	});

	return (
		<Stack style={styles.container} gap={0} spacing={{ marginTop: 'xl' }}>
			{/* Header */}
			<Stack
				direction="horizontal"
				justify="space-between"
				spacing={{ paddingHorizontal: 'lg', paddingVertical: 'sm' }}
				align="center"
			>
				{/* User's data */}
				<Stack gap="sm" direction="horizontal" justify="center" align="center">
					<Image style={styles.userAvatar} source={{ uri: item.user.profilePictureUrl }} />
					<Text weight="medium">{item.user.name}</Text>
				</Stack>
				<Stack gap={0}>
					<Text size="base" weight="medium" align="right">
						{item.title}
					</Text>
					<Text size="sm" weight="medium" align="right">
						{formatRelativeTime(item.finalizedAtUtc)}
					</Text>
				</Stack>
			</Stack>

			{/* Image carousel */}
			<ImageCarousel images={item.pictures} />

			{/* Footer */}
			<Stack
				direction="horizontal"
				spacing={{ paddingHorizontal: 'lg', paddingVertical: 'xl' }}
				justify="center"
				align="center"
				gap={0}
			>
				{/* Location */}
				<Stack
					gap="xs"
					direction="horizontal"
					align="center"
					style={styles.footerSection}
					spacing={{ paddingHorizontal: 'sm' }}
				>
					<Icon name="location-outline" size="xs" color={theme.colors.feedItem.footerElements} />
					<Text size="base" numberOfLines={1} style={styles.locationText}>
						{item.locationPlace.displayName}
					</Text>
				</Stack>

				{/* Pictures count */}
				<Stack
					gap="xs"
					direction="horizontal"
					align="center"
					style={styles.footerSection}
					spacing={{ paddingHorizontal: 'sm' }}
				>
					<Icon name="camera-outline" size="xs" color={theme.colors.feedItem.footerElements} />
					<Text size="base" style={styles.footerText}>
						<FormattedMessage {...messages.picturesCount} values={{ count: item.pictures?.length * 2 }} />
					</Text>
				</Stack>

				{/* Participants */}
				<Stack gap="xs" direction="horizontal" align="center" spacing={{ paddingHorizontal: 'sm' }}>
					<Icon name="groups" library="material" size="xs" color={theme.colors.feedItem.footerElements} />
					<Text size="base" style={styles.footerText}>
						<FormattedMessage {...messages.participants} values={{ count: item.participantsCount }} />
					</Text>
				</Stack>
			</Stack>
		</Stack>
	);
};
export default FeedItem;
