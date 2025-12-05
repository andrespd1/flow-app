import { Image, StyleSheet } from 'react-native';
import { Stack, Text } from './base';
import { useMemo } from 'react';
import { DEFAULT_PROFILE_PICTURE_URL } from '@src/constants/defaults';
import { FontSize } from '@src/theme';

type UserAvatarLayout = 'horizontal' | 'vertical';

interface UserAvatarProps {
	profilePictureUrl: string;
	name?: string;
	size?: number;
	textSize?: FontSize;
	layout?: UserAvatarLayout;
	bold?: boolean;
}

const UserAvatar = ({
	profilePictureUrl,
	name,
	size = 24,
	textSize,
	layout = 'horizontal',
	bold,
}: UserAvatarProps) => {
	const styles = useMemo(
		() =>
			StyleSheet.create({
				avatar: {
					height: size,
					width: size,
					borderRadius: size / 2,
					resizeMode: 'cover' as const,
				},
			}),
		[size],
	);

	const stackDirection = layout === 'horizontal' ? 'horizontal' : 'vertical';

	return (
		<Stack gap="sm" direction={stackDirection} justify="center" align="center">
			<Image style={styles.avatar} source={{ uri: profilePictureUrl || DEFAULT_PROFILE_PICTURE_URL }} />
			{name && (
				<Text weight={bold ? 'bold' : 'medium'} size={textSize}>
					{name}
				</Text>
			)}
		</Stack>
	);
};

export default UserAvatar;
