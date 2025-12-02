import { Icon, Stack } from '../base';
import { useMemo, useState } from 'react';
import { useTheme } from '@src/theme';
import { Pressable } from 'react-native';
import { getIconConfig } from './utils/getIconConfig';
import ThumbnailStack from './components/ThumbnailStack';
import RequestChangeForm from './components/RequestChangeForm';
import PhotoPromptInfo from './components/PhotoPromptInfo';

interface Participant {
	name?: string;
	profilePictureUrl: string;
}

interface PhotoPromptItemProps {
	title?: string;
	participants?: Participant[];
	thumbnails?: string[];
	onPressThumbnails?: () => void;
	variant: 'pending' | 'others' | 'completed';
}

const PhotoPromptItem = ({
	title = '',
	participants = [],
	thumbnails = [],
	onPressThumbnails,
	variant,
}: PhotoPromptItemProps) => {
	const [isRequestingChange, setIsRequestingChange] = useState(false);
	const { theme } = useTheme();

	const hasThumbnails = thumbnails.length > 0;

	const leftIconConfig = useMemo(
		() => getIconConfig(variant, hasThumbnails, isRequestingChange, theme),
		[variant, hasThumbnails, isRequestingChange, theme],
	);

	const rightElement = useMemo(() => {
		if (isRequestingChange) {
			return (
				<Pressable
					onPress={() => {
						//TODO: Send API request to generate new photo prompt
					}}
				>
					<Icon
						name="checkmark"
						circle={{
							size: '2xl',
							color: theme.colors.photoPromptItem.iconCircleCompleted,
						}}
						color={theme.colors.photoPromptItem.iconTextSuccess}
					/>
				</Pressable>
			);
		}
		if (variant !== 'others') {
			return <ThumbnailStack thumbnails={thumbnails} onPress={onPressThumbnails} />;
		}
	}, [isRequestingChange, thumbnails, onPressThumbnails, variant, theme]);

	return (
		<Pressable onPress={variant === 'others' ? undefined : onPressThumbnails}>
			<Stack
				direction="horizontal"
				spacing={{ padding: 'xl' }}
				justify={variant === 'others' ? 'start' : 'space-between'}
				align="center"
				style={{ backgroundColor: theme.colors.photoPromptItem.background, borderRadius: 16, width: 360 }}
			>
				<Pressable
					onPress={() => {
						if (variant === 'pending') setIsRequestingChange(!isRequestingChange);
					}}
				>
					<Icon
						name={leftIconConfig.name}
						circle={
							leftIconConfig.backgroundColor
								? {
										size: '2xl',
										color: leftIconConfig.backgroundColor,
									}
								: undefined
						}
						color={leftIconConfig.color}
						library={leftIconConfig.library}
					/>
				</Pressable>
				<Stack style={{ flexShrink: 1 }} gap="xs">
					{isRequestingChange ? (
						<RequestChangeForm title={title} />
					) : (
						<PhotoPromptInfo
							title={title}
							participants={participants}
							variant={variant}
							hasThumbnails={hasThumbnails}
						/>
					)}
				</Stack>
				{rightElement}
			</Stack>
		</Pressable>
	);
};

export default PhotoPromptItem;
