import { Icon, Stack, Text } from '../base';
import { useMemo, useState } from 'react';
import { useTheme } from '@src/theme';
import { Pressable, ActivityIndicator } from 'react-native';
import { getIconConfig } from './utils/getIconConfig';
import ThumbnailStack from './components/ThumbnailStack';
import RequestChangeForm from './components/RequestChangeForm';
import PhotoPromptInfo from './components/PhotoPromptInfo';
import { GetEventDetailsResponse } from '@flow/shared';
import { useIntl, defineMessages } from 'react-intl';

const photoPromptItemMessages = defineMessages({
	uploading: {
		id: 'photoPromptItem.uploading',
		defaultMessage: 'Uploading...',
	},
});

interface Participant {
	userId?: string;
	name?: string;
	profilePictureUrl: string;
}

type Gallery = NonNullable<GetEventDetailsResponse['gallery']>;
type Submissions = NonNullable<Gallery['submissions']>;
export type Submission = Submissions[number];

interface PhotoPromptItemProps {
	title?: string;
	participants?: Participant[];
	submissions?: Submission[];
	onOpenSubmissionPicker?: (submissions: Submission[]) => void;
	onOpenCamera?: () => void;
	variant: 'pending' | 'others' | 'completed';
	currentUserId?: string;
	hasCurrentUserSubmitted?: boolean;
	isUploading?: boolean;
}

const PhotoPromptItem = ({
	title = '',
	participants = [],
	submissions = [],
	onOpenSubmissionPicker,
	onOpenCamera,
	variant,
	currentUserId,
	hasCurrentUserSubmitted = false,
	isUploading = false,
}: PhotoPromptItemProps) => {
	const [isRequestingChange, setIsRequestingChange] = useState(false);
	const { theme } = useTheme();
	const intl = useIntl();

	// Derive thumbnails from submissions
	const thumbnails = useMemo(() => submissions.map((s) => s.thumbnailUrl), [submissions]);
	const hasThumbnails = thumbnails.length > 0;

	const shouldShowThumbnails = variant === 'pending' ? hasCurrentUserSubmitted : hasThumbnails;

	// Handler for when user clicks thumbnails or participant group
	const handleOpenPicker = () => {
		if (submissions.length > 0) {
			onOpenSubmissionPicker?.(submissions);
		} else if (variant === 'pending' && !hasCurrentUserSubmitted) {
			// Open camera if user hasn't submitted and it's their mission
			onOpenCamera?.();
		}
	};

	const filteredParticipants = useMemo(() => {
		if ((variant === 'pending' || variant === 'others') && currentUserId) {
			return participants.filter((p) => p.userId !== currentUserId);
		}
		return participants;
	}, [participants, variant, currentUserId]);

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
		if (variant === 'completed' && !hasThumbnails) {
			return null;
		} else if (variant !== 'others') {
			return (
				<ThumbnailStack thumbnails={shouldShowThumbnails ? thumbnails : []} onPress={handleOpenPicker} />
			);
		}
	}, [isRequestingChange, thumbnails, handleOpenPicker, variant, theme, shouldShowThumbnails]);

	return (
		<Pressable onPress={handleOpenPicker}>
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
						<>
							<PhotoPromptInfo
								title={title}
								participants={filteredParticipants}
								variant={variant}
								hasThumbnails={hasThumbnails}
								onPressParticipants={handleOpenPicker}
							/>
							{hasCurrentUserSubmitted && isUploading && (
								<Stack direction="horizontal" align="center" gap="xs">
									<ActivityIndicator size="small" color={theme.colors.primary} />
									<Text size="sm" style={{ color: theme.colors.textSecondary }}>
										{intl.formatMessage(photoPromptItemMessages.uploading)}
									</Text>
								</Stack>
							)}
						</>
					)}
				</Stack>
				{rightElement}
			</Stack>
		</Pressable>
	);
};

export default PhotoPromptItem;
