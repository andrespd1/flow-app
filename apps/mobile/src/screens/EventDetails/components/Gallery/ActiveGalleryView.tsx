import { useMemo } from 'react';
import { Stack, Text } from '@src/components';
import PhotoPromptItem from '@src/components/PhotoPromptItem/PhotoPromptItem';
import { useTheme } from '@src/theme';
import { useIntl, defineMessages } from 'react-intl';
import { mockActiveGalleryData, MOCK_CURRENT_USER_ID } from './mockActiveGalleryData';

const ActiveGalleryViewMessages = defineMessages({
	headerTitle: {
		id: 'activeGalleryView.headerTitle',
		defaultMessage: 'Time to capture the moment!',
	},
	yourMissions: {
		id: 'activeGalleryView.yourMissions',
		defaultMessage: 'Your missions',
	},
	fromOthers: {
		id: 'activeGalleryView.fromOthers',
		defaultMessage: 'From others',
	},
});

const ActiveGalleryView = () => {
	const { theme } = useTheme();
	const intl = useIntl();

	// TODO: Replace with actual user ID from auth context
	const currentUserId = MOCK_CURRENT_USER_ID;

	const { yourMissions, fromOthers } = useMemo(() => {
		const prompts = mockActiveGalleryData.photoPrompts;
		return {
			yourMissions: prompts.filter((p) => p.assignedToUserId === currentUserId),
			fromOthers: prompts.filter((p) => p.assignedToUserId !== currentUserId),
		};
	}, [currentUserId]);

	return (
		<Stack justify="center" align="center" gap="lg" spacing={{ paddingHorizontal: 'xl' }}>
			<Text
				size="4xl"
				style={{ textAlign: 'center', color: theme.colors.textOnBackground, marginBottom: 12 }}
				weight="bold"
			>
				{intl.formatMessage(ActiveGalleryViewMessages.headerTitle)}
			</Text>

			{yourMissions.length > 0 && (
				<Stack style={{ width: '100%' }} spacing={{ marginBottom: 'xl' }}>
					<Text weight="semibold" style={{ color: theme.colors.textSecondary }}>
						{intl.formatMessage(ActiveGalleryViewMessages.yourMissions)}
					</Text>
					<Stack gap="sm">
						{yourMissions.map((mission) => (
							<PhotoPromptItem
								key={mission.id}
								title={mission.title}
								participants={mission.participants.map((p) => ({
									name: p.name,
									profilePictureUrl: p.profilePictureUrl,
								}))}
								thumbnails={mission.thumbnails?.map((t) => t.url)}
								onPressThumbnails={() => console.log('Thumbnails pressed for mission:', mission.id)}
								variant={'pending'}
							/>
						))}
					</Stack>
				</Stack>
			)}

			{fromOthers.length > 0 && (
				<Stack>
					<Text weight="semibold" style={{ color: theme.colors.textSecondary }}>
						{intl.formatMessage(ActiveGalleryViewMessages.fromOthers)}
					</Text>
					<Stack gap="sm">
						{fromOthers.map((mission) => (
							<PhotoPromptItem
								key={mission.id}
								title={mission.title}
								participants={mission.participants.map((p) => ({
									name: p.name,
									profilePictureUrl: p.profilePictureUrl,
								}))}
								variant="others"
							/>
						))}
					</Stack>
				</Stack>
			)}
		</Stack>
	);
};

export default ActiveGalleryView;
