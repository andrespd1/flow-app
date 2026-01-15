import { useIntl, defineMessages } from 'react-intl';
import BottomSheet from '@src/components/BottomSheet';
import PhotoPromptItem, { Submission } from '@src/components/PhotoPromptItem/PhotoPromptItem';
import { GetEventDetailsResponse } from '@flow/shared';
import { Stack } from '@src/components';

const SCOPE = 'flow.screens.EventDetails.MissionsBottomSheet';
const MissionsBottomSheetMessages = defineMessages({
	title: {
		id: `${SCOPE}.title`,
		defaultMessage: "{eventName}'s missions",
	},
});

type Gallery = NonNullable<GetEventDetailsResponse['gallery']>;
type PhotoPrompts = NonNullable<Gallery['photoPrompts']>;

interface MissionsBottomSheetProps {
	visible: boolean;
	onClose: () => void;
	eventName: string;
	photoPrompts: PhotoPrompts;
	submissions: Submission[];
}

const MissionsBottomSheet = ({
	visible,
	onClose,
	eventName,
	photoPrompts,
	submissions,
}: MissionsBottomSheetProps) => {
	const intl = useIntl();

	return (
		<BottomSheet
			visible={visible}
			onClose={onClose}
			title={intl.formatMessage(MissionsBottomSheetMessages.title, { eventName })}
			minHeight={0.5}
			maxHeight={0.8}
			isScrollable={true}
			contentStyle={{ paddingHorizontal: 0 }}
		>
			<Stack align="center">
				{photoPrompts?.map((mission) => (
					<PhotoPromptItem
						key={mission.id}
						title={mission.title}
						participants={mission.assignedUsers.map((user) => ({
							userId: user.userId,
							name: user.name,
							profilePictureUrl: user.profilePictureUrl ?? '',
						}))}
						submissions={submissions.filter((submission) => submission.photoPromptId === mission.id)}
						variant="completed"
					/>
				))}
			</Stack>
		</BottomSheet>
	);
};

export default MissionsBottomSheet;
