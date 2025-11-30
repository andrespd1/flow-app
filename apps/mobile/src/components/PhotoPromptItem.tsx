import { Image, Pressable, View } from 'react-native';
import { Icon, Stack, Text } from './base';
import UserAvatarGroup from './UserAvatarGroup';
import { useMemo } from 'react';
import { useTheme } from '@src/theme';

interface Participant {
	name?: string;
	profilePictureUrl: string;
}

interface PhotoPromptItemProps {
	title?: string;
	participants?: Participant[];
	thumbnails?: string[];
	onPressThumbnails?: () => void;
	isFinalized?: boolean;
}

const THUMBNAIL_SIZE = 44;
const THUMBNAIL_OFFSET = 3;

const PhotoPromptItem = ({
	title = '',
	participants = [],
	thumbnails = [],
	onPressThumbnails,
	isFinalized = false,
}: PhotoPromptItemProps) => {
	const { theme } = useTheme();

	// Calculate container size based on number of thumbnails
	const thumbnailContainerSize = useMemo(() => {
		const count = Math.min(thumbnails.length, 3);
		if (count === 0) return THUMBNAIL_SIZE;
		return THUMBNAIL_SIZE + (count - 1) * THUMBNAIL_OFFSET;
	}, [thumbnails.length]);

	// Get up to 3 thumbnails and calculate their positions
	const visibleThumbnails = useMemo(() => {
		return thumbnails.slice(0, 3).map((url, index) => ({
			url,
			left: index * THUMBNAIL_OFFSET,
			top: index * THUMBNAIL_OFFSET,
			zIndex: 3 - index,
		}));
	}, [thumbnails]);

	// Center single or double thumbnails
	const shouldCenter = visibleThumbnails.length < 3;

	return (
		<Stack
			direction="horizontal"
			spacing={{ padding: 'xl' }}
			justify="space-between"
			align="center"
			style={{ backgroundColor: theme.colors.photoPromptItem.background, borderRadius: 16, width: 360 }}
		>
			<Icon
				name={thumbnails.length ? 'checkmark-circle' : 'camera'}
				circle={{
					size: '2xl',
					color: thumbnails.length
						? theme.colors.photoPromptItem.iconCircleCompleted
						: theme.colors.photoPromptItem.iconCircleIncomplete,
				}}
			/>
			<Stack style={{ flexShrink: 1 }} gap="xs">
				<Text
					weight="semibold"
					size="lg"
					numberOfLines={3}
					style={{ textDecorationLine: isFinalized && !thumbnails.length ? 'line-through' : 'none' }}
				>
					{title}
				</Text>
				<UserAvatarGroup users={participants} />
			</Stack>
			{thumbnails.length > 0 ? (
				<Pressable
					style={{
						position: 'relative',
						width: thumbnailContainerSize,
						height: thumbnailContainerSize,
						justifyContent: shouldCenter ? 'center' : 'flex-start',
						alignItems: shouldCenter ? 'center' : 'flex-start',
					}}
					onPress={onPressThumbnails}
				>
					{visibleThumbnails.map((thumbnail, index) => (
						<Image
							key={`${thumbnail.url}-${index}`}
							source={{ uri: thumbnail.url }}
							style={{
								width: THUMBNAIL_SIZE,
								height: THUMBNAIL_SIZE,
								borderRadius: 8,
								position: shouldCenter && visibleThumbnails.length === 1 ? 'relative' : 'absolute',
								left: shouldCenter && visibleThumbnails.length === 1 ? undefined : thumbnail.left,
								top: shouldCenter && visibleThumbnails.length === 1 ? undefined : thumbnail.top,
								zIndex: thumbnail.zIndex,
							}}
						/>
					))}
				</Pressable>
			) : (
				<View
					style={{
						height: THUMBNAIL_SIZE,
						width: THUMBNAIL_SIZE,
						backgroundColor: theme.colors.photoPromptItem.placeholderBackground,
						borderWidth: 1,
						borderStyle: 'dashed',
						borderColor: theme.colors.photoPromptItem.placeholderBorder,
						borderRadius: 8,
						justifyContent: 'center',
						alignItems: 'center',
					}}
				>
					<Icon name="add" />
				</View>
			)}
		</Stack>
	);
};

export default PhotoPromptItem;
