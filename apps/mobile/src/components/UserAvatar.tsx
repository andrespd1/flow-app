import { Image, StyleSheet } from 'react-native';
import { Stack, Text } from './base';
import { useMemo } from 'react';

type UserAvatarLayout = 'horizontal' | 'vertical';

interface UserAvatarProps {
	profilePictureUrl: string;
	name: string;
	size?: number;
	layout?: UserAvatarLayout;
	bold?: boolean;
}

const UserAvatar = ({ profilePictureUrl, name, size = 24, layout = 'horizontal', bold }: UserAvatarProps) => {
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
			{Boolean(profilePictureUrl) && <Image style={styles.avatar} source={{ uri: profilePictureUrl }} />}
			<Text weight={bold ? 'bold' : 'medium'}>{name}</Text>
		</Stack>
	);
};

export default UserAvatar;
