import { Image, Pressable, View } from 'react-native';
import { useTheme } from '@src/theme';
import { useMemo } from 'react';
import { Icon } from '@src/components/base';

interface ThumbnailStackProps {
	thumbnails: string[];
	onPress?: () => void;
}

const THUMBNAIL_SIZE = 44;
const THUMBNAIL_OFFSET = 3;

const ThumbnailStack = ({ thumbnails, onPress }: ThumbnailStackProps) => {
	const { theme } = useTheme();

	const thumbnailContainerSize = useMemo(() => {
		const count = Math.min(thumbnails.length, 3);
		if (count === 0) return THUMBNAIL_SIZE;
		return THUMBNAIL_SIZE + (count - 1) * THUMBNAIL_OFFSET;
	}, [thumbnails.length]);

	const visibleThumbnails = useMemo(() => {
		return thumbnails.slice(0, 3).map((url, index) => ({
			url,
			left: index * THUMBNAIL_OFFSET,
			top: index * THUMBNAIL_OFFSET,
			zIndex: 3 - index,
		}));
	}, [thumbnails]);

	const shouldCenter = visibleThumbnails.length < 3;

	const content =
		thumbnails.length === 0 ? (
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
		) : (
			<View
				style={{
					position: 'relative',
					width: thumbnailContainerSize,
					height: thumbnailContainerSize,
					justifyContent: shouldCenter ? 'center' : 'flex-start',
					alignItems: shouldCenter ? 'center' : 'flex-start',
				}}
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
			</View>
		);

	if (onPress) {
		return <Pressable onPress={onPress}>{content}</Pressable>;
	}

	return content;
};

export default ThumbnailStack;
