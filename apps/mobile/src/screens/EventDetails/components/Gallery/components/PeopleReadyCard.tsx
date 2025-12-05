import { StyleSheet } from 'react-native';
import { Stack, Text } from '@src/components';
import UserAvatarGroup from '@src/components/UserAvatarGroup';
import { useTheme } from '@src/theme';

interface PeopleReadyCardProps {
	guestProfilePictures: string[];
	peopleReadyMessage: string;
}

const PeopleReadyCard = ({ guestProfilePictures, peopleReadyMessage }: PeopleReadyCardProps) => {
	const { theme } = useTheme();

	const styles = StyleSheet.create({
		cardContainer: {
			backgroundColor: theme.colors.galleryTab.itemBackground,
			borderRadius: 12,
			borderWidth: 1,
			borderColor: theme.colors.galleryTab.itemBorder,
		},
	});

	return (
		<Stack
			direction="horizontal"
			spacing={{ padding: 'xl' }}
			style={styles.cardContainer}
			align="center"
			justify="center"
			gap={'xs'}
		>
			{Boolean(guestProfilePictures.length) && (
				<UserAvatarGroup profilePictureUrls={guestProfilePictures} />
			)}
			<Text
				style={{
					color: theme.colors.galleryTab.secondary,
					flexShrink: 1,
					textAlign: 'center',
					height: 20,
				}}
				numberOfLines={1}
			>
				{peopleReadyMessage}
			</Text>
		</Stack>
	);
};

export default PeopleReadyCard;
