import { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, Text, Icon, Button } from '@src/components';
import PhotoPromptItem, { Submission } from '@src/components/PhotoPromptItem/PhotoPromptItem';
import SubmissionPickerBottomSheet from './components/SubmissionPickerBottomSheet';
import { useTheme } from '@src/theme';
import { useIntl, defineMessages } from 'react-intl';
import { GetEventDetailsResponse } from '@flow/shared/responses';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { optimisticMissionService, photoUploadQueue, PhotoUploadQueueItem } from '@src/services/queues';
import { useEventDetails } from '../../EventDetailsContext';

const SCOPE = 'flow.screens.EventDetails.ActiveGalleryView';
const ActiveGalleryViewMessages = defineMessages({
	headerTitle: {
		id: `${SCOPE}.headerTitle`,
		defaultMessage: 'Time to capture the moment!',
	},
	yourMissions: {
		id: `${SCOPE}.yourMissions`,
		defaultMessage: 'Your missions',
	},
	fromOthers: {
		id: `${SCOPE}.fromOthers`,
		defaultMessage: 'From others',
	},
	missionsComingSoon: {
		id: `${SCOPE}.missionsComingSoon`,
		defaultMessage: 'Hang tight!',
	},
	notificationHint: {
		id: `${SCOPE}.notificationHint`,
		defaultMessage: "We'll ping you when it's time to snap some photos!",
	},
	preparingMissionsTitle: {
		id: `${SCOPE}.preparingMissionsTitle`,
		defaultMessage: 'Preparing your missions',
	},
	preparingMissionsHint: {
		id: `${SCOPE}.preparingMissionsHint`,
		defaultMessage:
			"We're creating personalized photo prompts for your event. This usually takes just a moment.",
	},
	refreshButton: {
		id: `${SCOPE}.refreshButton`,
		defaultMessage: 'Refresh',
	},
});

interface ActiveGalleryViewProps {
	gallery: NonNullable<GetEventDetailsResponse['gallery']>;
	details: NonNullable<GetEventDetailsResponse['details']>;
	guests: NonNullable<GetEventDetailsResponse['guests']>;
	currentUserId: string | undefined;
	eventId: string;
	onSubmissionSelect?: (submissionId: string) => void;
}

const ActiveGalleryView = ({
	gallery,
	details,
	guests,
	currentUserId,
	eventId,
	onSubmissionSelect,
}: ActiveGalleryViewProps) => {
	const { theme } = useTheme();
	const intl = useIntl();
	const navigation = useNavigation();
	const { refetch, isLoading } = useEventDetails();

	// BottomSheet state
	const [bottomSheetVisible, setBottomSheetVisible] = useState(false);
	const [selectedPrompt, setSelectedPrompt] = useState<{
		submissions: Submission[];
		participants: { userId: string; name: string; profilePictureUrl: string | null }[];
	} | null>(null);

	// Optimistic state tracking
	const [optimisticMissions, setOptimisticMissions] = useState<Set<string>>(new Set());
	const [uploadingMissions, setUploadingMissions] = useState<Set<string>>(new Set());

	// Current time state for filtering scheduled prompts
	const [currentTime, setCurrentTime] = useState(new Date());

	// Timer to update current time
	useEffect(() => {
		const interval = setInterval(() => {
			setCurrentTime(new Date());
		}, 5000);

		return () => clearInterval(interval);
	}, []);

	// Load optimistic state and check queue status
	useEffect(() => {
		const loadOptimisticState = async () => {
			const pending = await optimisticMissionService.getPendingMissions();
			setOptimisticMissions(new Set(pending));

			// Check which missions are actively uploading (in queue)
			const uploadingSet = new Set<string>();
			for (const promptId of pending) {
				const status = await photoUploadQueue.getQueueStatus(
					(item) =>
						item.type === 'PHOTO_UPLOAD' &&
						(item.payload as PhotoUploadQueueItem['payload']).promptId === promptId,
				);
				if (status.isPending) {
					uploadingSet.add(promptId);
				}
			}
			setUploadingMissions(uploadingSet);
		};

		loadOptimisticState();
	}, [gallery]);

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
		if (!currentUserId) return false;

		// Check server submissions
		const hasServerSubmission =
			gallery.submissions?.some(
				(submission) =>
					submission.photoPromptId === promptId && submission.submittedBy.userId === currentUserId,
			) ?? false;

		// Check optimistic state (pending uploads)
		const hasPendingSubmission = optimisticMissions.has(promptId);

		return hasServerSubmission || hasPendingSubmission;
	};

	// Check if mission is uploading
	const isMissionUploading = (promptId: string) => {
		return uploadingMissions.has(promptId);
	};

	// Get submissions for a specific prompt
	const getSubmissionsForPrompt = (promptId: string): Submission[] => {
		if (!gallery.submissions) return [];

		return gallery.submissions.filter((submission) => submission.photoPromptId === promptId);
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
		setBottomSheetVisible(false);
		if (onSubmissionSelect) {
			onSubmissionSelect(submission.id);
		}
	};

	const showEmptyState = yourMissions.length === 0 && fromOthers.length === 0;
	const noPhotoPrompts = !gallery.photoPrompts || gallery.photoPrompts.length === 0;

	const renderContent = () => {
		if (noPhotoPrompts) {
			return (
				<View style={styles.emptyStateContainer}>
					<View style={[styles.iconContainer, { backgroundColor: theme.colors.galleryTab.itemBackground }]}>
						<Icon name="time-outline" size={64} color={theme.colors.notification.emptyStateIcon} />
					</View>

					<Text
						size="3xl"
						weight="semibold"
						style={[styles.primaryText, { color: theme.colors.notification.emptyStateText }]}
					>
						{intl.formatMessage(ActiveGalleryViewMessages.preparingMissionsTitle)}
					</Text>

					<Text
						size="md"
						style={[styles.secondaryText, { color: theme.colors.notification.emptyStateSubtext }]}
					>
						{intl.formatMessage(ActiveGalleryViewMessages.preparingMissionsHint)}
					</Text>

					<Button
						onPress={() => refetch()}
						icon={{ name: 'refresh-outline' }}
						iconDirection="left"
						disabled={isLoading}
						style={{ marginTop: 8 }}
					>
						{intl.formatMessage(ActiveGalleryViewMessages.refreshButton)}
					</Button>
				</View>
			);
		}

		if (showEmptyState) {
			return (
				<View style={styles.emptyStateContainer}>
					<View style={[styles.iconContainer, { backgroundColor: theme.colors.galleryTab.itemBackground }]}>
						<Icon name="albums-outline" size={64} color={theme.colors.notification.emptyStateIcon} />
					</View>

					<Text
						size="3xl"
						weight="semibold"
						style={[styles.primaryText, { color: theme.colors.notification.emptyStateText }]}
					>
						{intl.formatMessage(ActiveGalleryViewMessages.missionsComingSoon)}
					</Text>

					<Text
						size="md"
						style={[styles.secondaryText, { color: theme.colors.notification.emptyStateSubtext }]}
					>
						{intl.formatMessage(ActiveGalleryViewMessages.notificationHint)}
					</Text>
				</View>
			);
		}

		return (
			<>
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
									title={mission.body}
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
														promptTitle: mission.body,
														eventId,
														eventDetails: { details, gallery, guests },
													},
												},
											}),
										);
									}}
									variant={'pending'}
									currentUserId={currentUserId}
									hasCurrentUserSubmitted={hasCurrentUserSubmittedForPrompt(mission.id)}
									isUploading={isMissionUploading(mission.id)}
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
									title={mission.body}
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
			</>
		);
	};

	return (
		<>
			<Stack justify="center" align="center" gap="lg" spacing={{ paddingHorizontal: 'xl' }}>
				{renderContent()}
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

const styles = StyleSheet.create({
	emptyStateContainer: {
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: 32,
		paddingVertical: 60,
	},
	iconContainer: {
		width: 120,
		height: 120,
		borderRadius: 60,
		justifyContent: 'center',
		alignItems: 'center',
		marginBottom: 24,
	},
	primaryText: {
		lineHeight: 28,
		textAlign: 'center',
		marginBottom: 8,
	},
	secondaryText: {
		lineHeight: 20,
		textAlign: 'center',
	},
});

export default ActiveGalleryView;
