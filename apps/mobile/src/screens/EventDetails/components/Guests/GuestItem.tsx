import { Icon, Stack, Text } from '@src/components';
import { useTheme } from '@src/theme';
import { InvitationStatus } from '@flow/shared/enums';
import { Image } from 'expo-image';
import { Pressable, View } from 'react-native';
import { DEFAULT_PROFILE_PICTURE_URL } from '@src/constants/defaults';

interface GuestItemProps {
	name: string;
	profilePhotoUrl: string | null;
	isHost: boolean;
	invitationStatus: InvitationStatus;
	description?: string;
	onOptionsPress?: () => void;
}

interface BadgeConfig {
	iconName: string;
	iconLibrary: 'material-community' | 'feather';
	label: string;
	backgroundColor: string;
}

const GuestItem = ({
	name,
	profilePhotoUrl,
	isHost,
	invitationStatus,
	description,
	onOptionsPress,
}: GuestItemProps) => {
	const { theme } = useTheme();

	const getBadgeConfig = (): BadgeConfig => {
		switch (invitationStatus) {
			case InvitationStatus.HOST:
				return {
					iconName: 'crown-outline',
					iconLibrary: 'material-community',
					label: 'Host',
					backgroundColor: theme.colors.guestItemBadge.host,
				};
			case InvitationStatus.ACCEPTED:
				return {
					iconName: 'check',
					iconLibrary: 'feather',
					label: 'Going',
					backgroundColor: theme.colors.guestItemBadge.accepted,
				};
			case InvitationStatus.PENDING:
				return {
					iconName: 'clock',
					iconLibrary: 'feather',
					label: 'Pending',
					backgroundColor: theme.colors.guestItemBadge.pending,
				};
			case InvitationStatus.DECLINED:
				return {
					iconName: 'x',
					iconLibrary: 'feather',
					label: 'Declined',
					backgroundColor: theme.colors.guestItemBadge.declined,
				};
		}
	};

	const badgeConfig = getBadgeConfig();

	return (
		<Stack direction="horizontal" align="center" justify="space-between" spacing={{ marginBottom: 'xl' }}>
			<Image
				source={profilePhotoUrl || DEFAULT_PROFILE_PICTURE_URL}
				contentFit="fill"
				style={{ height: 32, width: 32, borderRadius: 16 }}
			/>
			<Stack gap={0} flex>
				<Text weight="semibold" size="xl" numberOfLines={1}>
					{name}
				</Text>
				{description && <Text size="base">{description}</Text>}
			</Stack>
			{/* Status Badge */}
			<View
				style={{
					flexDirection: 'row',
					alignItems: 'center',
					backgroundColor: badgeConfig.backgroundColor,
					borderRadius: 15,
					paddingHorizontal: 10,
					paddingVertical: 4,
					gap: 4,
				}}
			>
				<Icon
					name={badgeConfig.iconName}
					library={badgeConfig.iconLibrary}
					size="sm"
					color={theme.colors.guestItemBadge.text}
				/>
				<Text weight="semibold" size="base" style={{ color: theme.colors.guestItemBadge.text }}>
					{badgeConfig.label}
				</Text>
			</View>
			{onOptionsPress && !isHost && (
				<Pressable style={{ justifyContent: 'center' }} onPress={onOptionsPress}>
					<Icon name="more-horizontal" library="feather" />
				</Pressable>
			)}
		</Stack>
	);
};

export default GuestItem;
