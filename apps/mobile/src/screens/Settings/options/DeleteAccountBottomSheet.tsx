import { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';
import { useIntl } from 'react-intl';
import { Stack, Text, SlideToConfirm } from '@src/components';
import BottomSheet from '@src/components/BottomSheet';
import { useTheme } from '@src/theme';
import { settingsMessages } from '../settingsMessages';

interface DeleteAccountBottomSheetProps {
	visible: boolean;
	onClose: () => void;
}

export default function DeleteAccountBottomSheet({
	visible,
	onClose,
}: Readonly<DeleteAccountBottomSheetProps>) {
	const intl = useIntl();
	const { theme } = useTheme();
	const [isDeletingAccount, setIsDeletingAccount] = useState(false);

	const handleDeleteAccountConfirm = useCallback(async () => {
		try {
			setIsDeletingAccount(true);
			// TODO: Call delete account API
			Alert.alert('Success', 'Account deleted successfully');
			onClose();
			// Navigate to auth or handle account deletion
		} catch (error) {
			Alert.alert('Error', 'Failed to delete account. Please try again.');
		} finally {
			setIsDeletingAccount(false);
		}
	}, [onClose]);

	return (
		<BottomSheet
			visible={visible}
			onClose={onClose}
			title={intl.formatMessage(settingsMessages.deleteAccountConfirmTitle)}
			icon={{ name: 'trash-outline' }}
			minHeight={0.5}
			maxHeight={0.6}
			isExpandable={false}
		>
			<Stack gap="lg" spacing={{ paddingTop: 'md' }}>
				<Text size="md" weight="regular" style={{ color: theme.colors.textSecondary }}>
					{intl.formatMessage(settingsMessages.deleteAccountConfirmMessage)}
				</Text>
				<Text size="md" weight="bold" style={{ color: theme.colors.error }}>
					{intl.formatMessage(settingsMessages.deleteAccountWarning)}
				</Text>
			</Stack>
			<View style={{ paddingTop: 64 }}>
				<SlideToConfirm
					onConfirm={handleDeleteAccountConfirm}
					text={intl.formatMessage(settingsMessages.deleteAccountSlide)}
					loading={isDeletingAccount}
				/>
			</View>
		</BottomSheet>
	);
}
