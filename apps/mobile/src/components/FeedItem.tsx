import { StyleSheet, Pressable } from 'react-native';
import { defineMessages, FormattedMessage } from 'react-intl';
import { Icon, Stack, Text } from './base';
import ImageCarousel, { ImageItem } from './ImageCarousel';
import UserAvatar from './UserAvatar';
import { useTheme } from '@src/theme';
import { formatRelativeTime } from '@utils/dateUtils';
import { useState } from 'react';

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
	onPress?: (imageIndex: number, pov: 'front' | 'rear') => void;
	onPipDragStart?: () => void;
	onPipDragEnd?: () => void;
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

const FeedItem = ({ data: { item }, onPress, onPipDragStart, onPipDragEnd }: FeedItemProps) => {
	const { theme } = useTheme();
	const [currentImageIndex, setCurrentImageIndex] = useState(0);
	const [currentPov, setCurrentPov] = useState<'front' | 'rear'>('front');

	// Extract only essential repeated styles
	const styles = StyleSheet.create({
		container: {
			borderRadius: 12,
			backgroundColor: theme.colors.feedItem.background,
			width: '100%',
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

	const handlePicturePress = () => {
		onPress?.(currentImageIndex, currentPov);
	};

	const handleContainerPress = () => {
		onPress?.(currentImageIndex, currentPov);
	};

	return (
		<Pressable onPress={handleContainerPress}>
			<Stack style={styles.container} gap={0} spacing={{ marginTop: 'xl' }}>
				{/* Header */}
				<Stack
					direction="horizontal"
					justify="space-between"
					spacing={{ paddingHorizontal: 'lg', paddingVertical: 'sm' }}
					align="center"
				>
					{/* User's data */}
					<UserAvatar
						profilePictureUrl={item.user.profilePictureUrl}
						name={item.user.name}
						size={24}
						layout="horizontal"
					/>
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
				<ImageCarousel
					images={item.pictures}
					onPictureClick={handlePicturePress}
					onIndexChange={setCurrentImageIndex}
					onPovChange={setCurrentPov}
					onPipDragStart={onPipDragStart}
					onPipDragEnd={onPipDragEnd}
				/>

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
		</Pressable>
	);
};
export default FeedItem;
