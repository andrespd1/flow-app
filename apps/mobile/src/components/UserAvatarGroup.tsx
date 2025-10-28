import { useTheme } from '@src/theme';
import { Image, StyleSheet, View } from 'react-native';
import { useMemo } from 'react';
import { Text } from './base';

// Constants
const DEFAULT_SIZE = 20;
const DEFAULT_MAX_VISIBLE = 3;
const OVERLAP_RATIO = 0.3;
const MAX_BADGE_COUNT = 9;

// Types and Interfaces
interface UserAvatarGroupProps {
	profilePictureUrls: string[];
	size?: number;
	maxVisible?: number;
}

const UserAvatarGroup = ({
	profilePictureUrls,
	size = DEFAULT_SIZE,
	maxVisible = DEFAULT_MAX_VISIBLE,
}: UserAvatarGroupProps) => {
	const { theme } = useTheme();

	// Calculate derived values
	const borderRadius = size / 2;
	const overlap = -size * OVERLAP_RATIO;
	const visibleUrls = profilePictureUrls.slice(0, maxVisible);
	const remainingCount = profilePictureUrls.length - maxVisible;
	const shouldShowBadge = remainingCount > 0;
	const displayCount = Math.min(remainingCount, MAX_BADGE_COUNT);

	// Memoize styles since this is a frequently used base component
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					flexDirection: 'row',
				},
				avatar: {
					width: size,
					height: size,
					borderRadius,
					borderWidth: 1,
					borderColor: theme.colors.UserAvatarGroup.border,
					resizeMode: 'cover',
				},
				avatarWithOverlap: {
					marginLeft: overlap,
				},
				badge: {
					width: size,
					height: size,
					borderRadius,
					backgroundColor: theme.colors.UserAvatarGroup.background,
					marginLeft: overlap,
					borderWidth: 1,
					borderColor: theme.colors.UserAvatarGroup.border,
					alignItems: 'center',
					justifyContent: 'center',
				},
			}),
		[size, borderRadius, overlap, theme],
	);

	// Handle empty array
	if (profilePictureUrls.length === 0) {
		return null;
	}

	return (
		<View style={styles.container}>
			{visibleUrls.map((url, index) => (
				<Image
					key={`${url}-${index}`}
					source={{ uri: url }}
					style={[styles.avatar, index > 0 && styles.avatarWithOverlap]}
				/>
			))}
			{shouldShowBadge && (
				<View style={styles.badge}>
					<Text size="sm" weight="medium">
						+{displayCount}
					</Text>
				</View>
			)}
		</View>
	);
};

export default UserAvatarGroup;
