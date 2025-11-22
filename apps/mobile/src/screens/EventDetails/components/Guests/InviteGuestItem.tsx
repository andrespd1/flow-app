import { Icon, Stack, Text } from '@src/components';
import { useTheme } from '@src/theme';
import { Image } from 'expo-image';
import { Pressable } from 'react-native';

interface InviteGuestItemProps {
	id: string;
	name: string;
	profilePhotoUrl: string | null;
	phoneNumber?: string;
	onRemove: (id: string) => void;
}

const InviteGuestItem = ({ id, name, profilePhotoUrl, phoneNumber, onRemove }: InviteGuestItemProps) => {
	const { theme } = useTheme();

	return (
		<Stack
			direction="horizontal"
			align="center"
			justify="space-between"
			style={{ backgroundColor: theme.colors.inviteGuestItem.background, borderRadius: 32 }}
			spacing={{ paddingVertical: 'lg', paddingHorizontal: 'sm', marginBottom: 'sm' }}
		>
			<Image source={profilePhotoUrl || undefined} style={{ height: 32, width: 32, borderRadius: 16 }} />
			<Stack gap={0} flex>
				<Text weight="semibold" size="xl" numberOfLines={1}>
					{name}
				</Text>
				{phoneNumber && (
					<Text size="base" style={{ color: theme.colors.textSecondary }}>
						{phoneNumber}
					</Text>
				)}
			</Stack>
			<Pressable onPress={() => onRemove(id)} style={{ justifyContent: 'center', paddingHorizontal: 12 }}>
				<Icon name="trash-2" library="feather" size="md" color={theme.colors.inviteGuestItem.removeIcon} />
			</Pressable>
		</Stack>
	);
};

export default InviteGuestItem;
