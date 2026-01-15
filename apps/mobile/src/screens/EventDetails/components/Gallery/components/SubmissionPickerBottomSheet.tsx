import { useMemo } from 'react';
import { Pressable, Image, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '@src/theme';
import { useIntl, defineMessages } from 'react-intl';
import BottomSheet from '@src/components/BottomSheet';
import { Stack, Text } from '@src/components/base';
import UserAvatar from '@src/components/UserAvatar';
import { Submission } from '@src/components/PhotoPromptItem/PhotoPromptItem';
import { formatSmartDateTime } from '@src/utils/dateUtils';

const SCOPE = 'flow.screens.EventDetails.SubmissionPickerBottomSheet';
const SubmissionPickerMessages = defineMessages({
	title: {
		id: `${SCOPE}.title`,
		defaultMessage: 'Mission Photos',
	},
	completed: {
		id: `${SCOPE}.completed`,
		defaultMessage: 'Completed',
	},
	notCompleted: {
		id: `${SCOPE}.notCompleted`,
		defaultMessage: 'Not Completed',
	},
});

interface Participant {
	userId: string;
	name: string;
	profilePictureUrl: string | null;
}

interface SubmissionPickerBottomSheetProps {
	visible: boolean;
	onClose: () => void;
	submissions: Submission[];
	participants: Participant[];
	currentUserId?: string;
	onSelectSubmission: (submission: Submission, index: number) => void;
}

const SubmissionPickerBottomSheet = ({
	visible,
	onClose,
	submissions,
	participants,
	currentUserId,
	onSelectSubmission,
}: SubmissionPickerBottomSheetProps) => {
	const { theme } = useTheme();
	const intl = useIntl();

	// Group submissions by user and separate current user
	const { currentUserSubmission, otherSubmissions, notCompletedParticipants } = useMemo(() => {
		const submissionsByUserId = new Map<string, Submission>();
		for (const sub of submissions) {
			submissionsByUserId.set(sub.submittedBy.userId, sub);
		}

		const currentUser = currentUserId ? submissionsByUserId.get(currentUserId) : undefined;
		const others = submissions.filter((sub) => sub.submittedBy.userId !== currentUserId);

		// Find participants who haven't submitted
		const notCompleted = participants.filter((p) => !submissionsByUserId.has(p.userId));

		return {
			currentUserSubmission: currentUser,
			otherSubmissions: others,
			notCompletedParticipants: notCompleted,
		};
	}, [submissions, participants, currentUserId]);

	// Get global index for a submission
	const getGlobalIndex = (submission: Submission) => {
		return submissions.indexOf(submission);
	};

	const renderSubmissionItem = (submission: Submission) => (
		<Pressable
			key={submission.id}
			onPress={() => onSelectSubmission(submission, getGlobalIndex(submission))}
			onPressIn={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
			style={({ pressed }) => ({
				flexDirection: 'row',
				alignItems: 'center',
				padding: 12,
				backgroundColor: pressed ? theme.colors.background : theme.colors.surfaceVariant,
				borderRadius: 12,
				gap: 12,
				width: '100%',
				opacity: pressed ? 0.9 : 1,
			})}
		>
			{/* User Avatar */}
			<UserAvatar profilePictureUrl={submission.submittedBy.profilePictureUrl || ''} size={40} />

			{/* User Name and Time */}
			<View style={{ flex: 1 }}>
				<Text weight="semibold" size="md">
					{submission.submittedBy.name}
				</Text>
				<Text size="sm" style={{ color: theme.colors.textSecondary }}>
					{formatSmartDateTime(submission.submittedAt, intl)}
				</Text>
			</View>

			{/* Thumbnail */}
			<Image
				source={{ uri: submission.thumbnailUrl }}
				style={{
					width: 60,
					height: 60,
					borderRadius: 8,
				}}
			/>
		</Pressable>
	);

	const renderNotCompletedItem = (participant: Participant) => (
		<View
			key={participant.userId}
			style={{
				flexDirection: 'row',
				alignItems: 'center',
				padding: 12,
				backgroundColor: theme.colors.surfaceVariant,
				borderRadius: 12,
				gap: 12,
				width: '100%',
			}}
		>
			{/* User Avatar */}
			<UserAvatar profilePictureUrl={participant.profilePictureUrl || ''} size={40} />

			{/* User Name */}
			<View style={{ flex: 1 }}>
				<Text weight="semibold" size="md" style={{ color: theme.colors.textSecondary }}>
					{participant.name}
				</Text>
				<Text size="sm" style={{ color: theme.colors.textPlaceholder }}>
					No photo yet
				</Text>
			</View>
		</View>
	);

	return (
		<BottomSheet
			visible={visible}
			onClose={onClose}
			title={intl.formatMessage(SubmissionPickerMessages.title)}
			isScrollable={true}
			minHeight={0.4}
			maxHeight={0.7}
		>
			<Stack style={{ paddingBottom: 20 }} gap="3xl">
				{/* Completed Section */}
				{(currentUserSubmission || otherSubmissions.length > 0) && (
					<Stack gap="sm">
						<Text weight="semibold" size="md" style={{ color: theme.colors.textTertiary }}>
							{intl.formatMessage(SubmissionPickerMessages.completed)}
						</Text>

						{/* Current user submission first (if exists) */}
						{currentUserSubmission && renderSubmissionItem(currentUserSubmission)}

						{/* Other submissions */}
						{otherSubmissions.map(renderSubmissionItem)}
					</Stack>
				)}

				{/* Not Completed Section */}
				{notCompletedParticipants.length > 0 && (
					<Stack gap="sm">
						<Text weight="semibold" size="md" style={{ color: theme.colors.textTertiary }}>
							{intl.formatMessage(SubmissionPickerMessages.notCompleted)}
						</Text>

						{notCompletedParticipants.map(renderNotCompletedItem)}
					</Stack>
				)}
			</Stack>
		</BottomSheet>
	);
};

export default SubmissionPickerBottomSheet;
