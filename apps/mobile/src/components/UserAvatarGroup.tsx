import { useTheme } from '@src/theme';
import { Image, StyleSheet, View } from 'react-native';
import { useMemo } from 'react';
import { Text } from './base';
import { DEFAULT_PROFILE_PICTURE_URL } from '@src/constants/defaults';
import { defineMessages, useIntl } from 'react-intl';

const SCOPE = 'flow.components.UserAvatarGroup';
const messages = defineMessages({
	others: {
		id: `${SCOPE}.others`,
		defaultMessage: 'others',
	},
});

// Constants
const DEFAULT_SIZE = 20;
const DEFAULT_MAX_VISIBLE = 3;
const OVERLAP_RATIO = 0.3;
const MAX_BADGE_COUNT = 9;
const DEFAULT_MAX_NAMES_VISIBLE = 2;

// Types and Interfaces
interface UserProfile {
	name?: string;
	profilePictureUrl: string;
}

interface UserAvatarGroupProps {
	profilePictureUrls?: string[];
	users?: UserProfile[];
	size?: number;
	maxVisible?: number;
	maxNamesVisible?: number;
}

const UserAvatarGroup = ({
	profilePictureUrls,
	users,
	size = DEFAULT_SIZE,
	maxVisible = DEFAULT_MAX_VISIBLE,
	maxNamesVisible = DEFAULT_MAX_NAMES_VISIBLE,
}: UserAvatarGroupProps) => {
	const { theme } = useTheme();
	const intl = useIntl();

	// Normalize input - support both old and new API
	const profiles = useMemo(() => {
		if (users) {
			return users;
		}
		if (profilePictureUrls) {
			return profilePictureUrls.map((url) => ({ profilePictureUrl: url }));
		}
		return [];
	}, [users, profilePictureUrls]);

	// Calculate derived values
	const borderRadius = size / 2;
	const overlap = -size * OVERLAP_RATIO;
	const visibleProfiles = profiles.slice(0, maxVisible);
	const remainingCount = profiles.length - maxVisible;
	const shouldShowBadge = remainingCount > 0;
	const displayCount = Math.min(remainingCount, MAX_BADGE_COUNT);

	// Calculate names text
	const namesText = useMemo(() => {
		if (!users || users.length === 0) return null;

		const names = users.map((u) => u.name).filter(Boolean) as string[];
		if (names.length === 0) return null;

		const visibleNames = names.slice(0, maxNamesVisible);
		const remainingNames = names.length - maxNamesVisible;

		if (remainingNames > 0) {
			const othersText = intl.formatMessage(messages.others);
			return `${visibleNames.join(', ')} +${remainingNames} ${othersText}`;
		}

		return visibleNames.join(', ');
	}, [users, maxNamesVisible, intl]);

	// Memoize styles since this is a frequently used base component
	const styles = useMemo(
		() =>
			StyleSheet.create({
				wrapper: {
					flexDirection: 'row',
					alignItems: 'center',
					gap: 4,
				},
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
	if (profiles.length === 0) {
		return null;
	}

	return (
		<View style={styles.wrapper}>
			<View style={styles.container}>
				{visibleProfiles.map((profile, index) => (
					<Image
						key={`${profile.profilePictureUrl}-${index}`}
						source={{ uri: profile.profilePictureUrl || DEFAULT_PROFILE_PICTURE_URL }}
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
			{namesText && (
				<Text size="sm" numberOfLines={1} style={{ flexShrink: 1 }}>
					{namesText}
				</Text>
			)}
		</View>
	);
};

export default UserAvatarGroup;
