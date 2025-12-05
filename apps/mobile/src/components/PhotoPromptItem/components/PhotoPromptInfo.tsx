import { Pressable } from 'react-native';
import { useTheme } from '@src/theme';
import { useIntl } from 'react-intl';
import { Text } from '@src/components/base';
import { PhotoPromptItemMessages } from '../PhotoPromptItemMessages';
import UserAvatarGroup from '@src/components/UserAvatarGroup';

interface Participant {
	name?: string;
	profilePictureUrl: string;
}

interface PhotoPromptInfo {
	title: string;
	participants: Participant[];
	variant: 'pending' | 'others' | 'completed';
	hasThumbnails: boolean;
	onPressParticipants?: () => void;
}

const PhotoPromptInfo = ({ title, participants, variant, hasThumbnails, onPressParticipants }: PhotoPromptInfo) => {
	const { theme } = useTheme();
	const intl = useIntl();

	return (
		<>
			<Text
				weight="semibold"
				size="lg"
				numberOfLines={3}
				style={{
					textDecorationLine: variant === 'completed' && !hasThumbnails ? 'line-through' : 'none',
				}}
			>
				{title}
			</Text>
			{Boolean(participants?.length) && (
				<Pressable onPress={onPressParticipants}>
					<Text size="xs2" style={{ color: theme.colors.textPlaceholder, marginBottom: 4 }}>
						{variant === 'pending'
							? intl.formatMessage(PhotoPromptItemMessages.sharedWith)
							: intl.formatMessage(PhotoPromptItemMessages.assignedTo)}
					</Text>
					<UserAvatarGroup
						users={participants.map((user) => ({ ...user, name: user.name?.split(' ')[0] }))}
					/>
				</Pressable>
			)}
		</>
	);
};

export default PhotoPromptInfo;
