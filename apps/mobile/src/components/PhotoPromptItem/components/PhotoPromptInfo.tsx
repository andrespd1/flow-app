import { useState } from 'react';
import { Pressable } from 'react-native';
import { useTheme } from '@src/theme';
import { useIntl } from 'react-intl';
import { Stack, Text } from '@src/components/base';
import { PhotoPromptItemMessages } from '../PhotoPromptItemMessages';
import UserAvatar from '@src/components/UserAvatar';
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
}

const PhotoPromptInfo = ({ title, participants, variant, hasThumbnails }: PhotoPromptInfo) => {
	const [openParticipantsList, setOpenParticipantsList] = useState(false);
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
				<Pressable
					onPress={() => {
						setOpenParticipantsList(!openParticipantsList);
					}}
				>
					<Text size="xs2" style={{ color: theme.colors.textPlaceholder, marginBottom: 4 }}>
						{intl.formatMessage(PhotoPromptItemMessages.sharedWith)}
					</Text>
					{openParticipantsList ? (
						<Stack justify="start" align="start" spacing={{ padding: 'md' }} gap="sm">
							{participants.map((participant, index) => (
								<UserAvatar
									key={participant.profilePictureUrl + index}
									profilePictureUrl={participant.profilePictureUrl}
									name={participant.name || ''}
									size={20}
									textSize="sm"
								/>
							))}
						</Stack>
					) : (
						<UserAvatarGroup
							users={participants.map((user) => ({ ...user, name: user.name?.split(' ')[0] }))}
						/>
					)}
				</Pressable>
			)}
		</>
	);
};

export default PhotoPromptInfo;
