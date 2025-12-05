import { useEffect, useMemo, useState } from 'react';
import { Stack, Text } from '@src/components';
import PhotoPromptItem, { Submission } from '@src/components/PhotoPromptItem/PhotoPromptItem';
import SubmissionPickerBottomSheet from '@src/components/SubmissionPickerBottomSheet';
import { useTheme } from '@src/theme';
import { useIntl, defineMessages } from 'react-intl';
import { GetEventDetailsResponse } from '@flow/shared/responses';
import { useNavigation, CommonActions } from '@react-navigation/native';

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

interface ActiveGalleryViewProps {
	gallery: NonNullable<GetEventDetailsResponse['gallery']>;
	currentUserId: string | undefined;
}

const ActiveGalleryView = ({ gallery, currentUserId }: ActiveGalleryViewProps) => {
	const { theme } = useTheme();
	const intl = useIntl();
	const navigation = useNavigation();

	// BottomSheet state
	const [bottomSheetVisible, setBottomSheetVisible] = useState(false);
	const [selectedPrompt, setSelectedPrompt] = useState<{
		submissions: Submission[];
		participants: { userId: string; name: string; profilePictureUrl: string | null }[];
	} | null>(null);

	// Current time state for filtering scheduled prompts
	const [currentTime, setCurrentTime] = useState(new Date());

	// Timer to update current time every minute
	useEffect(() => {
		const interval = setInterval(() => {
			setCurrentTime(new Date());
		}, 60000);

		return () => clearInterval(interval);
	}, []);

	const { yourMissions, fromOthers } = useMemo(() => {
		if (!currentUserId) {
			return { yourMissions: [], fromOthers: [] };
		}

		// Filter prompts that are scheduled at or before current time
		const visiblePrompts = gallery.photoPrompts.filter((prompt) => {
			const scheduledAt = new Date(prompt.scheduledAt);
			return scheduledAt <= currentTime;
		});

		return {
			yourMissions: visiblePrompts.filter((prompt) =>
				prompt.assignedUsers.some((assignedUser) => assignedUser.userId === currentUserId),
			),
			fromOthers: visiblePrompts.filter(
				(prompt) => !prompt.assignedUsers.some((assignedUser) => assignedUser.userId === currentUserId),
			),
		};
	}, [gallery.photoPrompts, currentUserId, currentTime]);

	// Check if current user has submitted for a specific prompt
	const hasCurrentUserSubmittedForPrompt = (promptId: string) => {
		if (!gallery.submissions || !currentUserId) return false;

		return gallery.submissions.some(
			(submission) =>
				submission.photoPromptId === promptId && submission.submittedBy.userId === currentUserId,
		);
	};

	// Get submissions for a specific prompt in the format PhotoPromptItem expects
	const getSubmissionsForPrompt = (promptId: string) => {
		if (!gallery.submissions) return [];

		return gallery.submissions
			.filter((submission) => submission.photoPromptId === promptId)
			.map((submission) => ({
				id: submission.id,
				userId: submission.submittedBy.userId,
				userName: submission.submittedBy.name,
				userProfilePictureUrl: submission.submittedBy.profilePictureUrl,
				thumbnailUrl: submission.thumbnailUrl,
				submittedAt: submission.submittedAt,
			}));
	};

	// Handler for opening submission picker
	const handleOpenSubmissionPicker = (
		promptId: string,
		submissions: Submission[],
		participants: { userId: string; name: string; profilePictureUrl: string | null }[],
	) => {
		setSelectedPrompt({ submissions, participants });
		setBottomSheetVisible(true);
	};

	// Handler for selecting a submission from the picker
	const handleSelectSubmission = (submission: Submission, index: number) => {
		console.log('Navigate to ImageCarousel at index:', index, submission);
		// TODO: Navigate to ImageCarousel
		setBottomSheetVisible(false);
	};

	return (
		<>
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
						<Stack gap="sm" align="center">
							{yourMissions.map((mission) => (
								<PhotoPromptItem
									key={mission.id}
									title={mission.title}
									participants={mission.assignedUsers.map((user) => ({
										userId: user.userId,
										name: user.name,
										profilePictureUrl: user.profilePictureUrl ?? '',
									}))}
									submissions={getSubmissionsForPrompt(mission.id)}
									onOpenSubmissionPicker={(submissions) => {
										handleOpenSubmissionPicker(
											mission.id,
											submissions,
											mission.assignedUsers.map((u) => ({
												userId: u.userId,
												name: u.name,
												profilePictureUrl: u.profilePictureUrl,
											})),
										);
									}}
									onOpenCamera={() => {
										navigation.dispatch(
											CommonActions.navigate({
												name: 'CameraStack',
												params: {
													screen: 'Camera',
													params: {
														promptId: mission.id,
														promptTitle: mission.title,
													},
												},
											}),
										);
									}}
									variant={'pending'}
									currentUserId={currentUserId}
									hasCurrentUserSubmitted={hasCurrentUserSubmittedForPrompt(mission.id)}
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
									participants={mission.assignedUsers.map((user) => ({
										userId: user.userId,
										name: user.name,
										profilePictureUrl: user.profilePictureUrl ?? '',
									}))}
									submissions={getSubmissionsForPrompt(mission.id)}
									onOpenSubmissionPicker={(submissions) => {
										handleOpenSubmissionPicker(
											mission.id,
											submissions,
											mission.assignedUsers.map((u) => ({
												userId: u.userId,
												name: u.name,
												profilePictureUrl: u.profilePictureUrl,
											})),
										);
									}}
									variant="others"
									currentUserId={currentUserId}
								/>
							))}
						</Stack>
					</Stack>
				)}
			</Stack>

			{selectedPrompt && (
				<SubmissionPickerBottomSheet
					visible={bottomSheetVisible}
					onClose={() => setBottomSheetVisible(false)}
					submissions={selectedPrompt.submissions}
					participants={selectedPrompt.participants}
					currentUserId={currentUserId}
					onSelectSubmission={handleSelectSubmission}
				/>
			)}
		</>
	);
};

export default ActiveGalleryView;
