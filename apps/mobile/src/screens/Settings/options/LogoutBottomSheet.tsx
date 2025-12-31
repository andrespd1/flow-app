import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { useIntl } from 'react-intl';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Stack, Button } from '@src/components';
import BottomSheet from '@src/components/BottomSheet';
import { useAuth } from '@src/contexts/AuthContext';
import { settingsMessages } from '../settingsMessages';
import { ProfileStackParamList } from '@src/navigation/types';

interface LogoutBottomSheetProps {
	visible: boolean;
	onClose: () => void;
}

type SettingsScreenNavigationProp = StackNavigationProp<ProfileStackParamList, 'Settings'>;

export default function LogoutBottomSheet({ visible, onClose }: Readonly<LogoutBottomSheetProps>) {
	const intl = useIntl();
	const navigation = useNavigation<SettingsScreenNavigationProp>();
	const { logout } = useAuth();
	const [isLoggingOut, setIsLoggingOut] = useState(false);

	const handleLogoutConfirm = useCallback(async () => {
		try {
			setIsLoggingOut(true);
			await logout();
			onClose();
			navigation.dispatch(
				CommonActions.reset({
					index: 0,
					routes: [{ name: 'Auth', params: { screen: 'Welcome' } }],
				}),
			);
		} catch (error) {
			Alert.alert('Error', 'Failed to log out. Please try again.');
		} finally {
			setIsLoggingOut(false);
		}
	}, [logout, navigation, onClose]);

	return (
		<BottomSheet
			visible={visible}
			onClose={onClose}
			title={intl.formatMessage(settingsMessages.logoutConfirmTitle)}
			description={intl.formatMessage(settingsMessages.logoutConfirmMessage)}
			icon={{ name: 'log-out-outline' }}
			minHeight={0.4}
			maxHeight={0.5}
			isExpandable={false}
		>
			<Stack direction="horizontal" gap="md" style={{ paddingTop: 64 }}>
				<Button
					variant="danger"
					onPress={handleLogoutConfirm}
					disabled={isLoggingOut}
					loading={isLoggingOut}
					style={{ flex: 1 }}
				>
					{intl.formatMessage(settingsMessages.logoutConfirm)}
				</Button>

				<Button onPress={onClose} variant="outline" disabled={isLoggingOut} style={{ flex: 1 }}>
					{intl.formatMessage(settingsMessages.logoutDismiss)}
				</Button>
			</Stack>
		</BottomSheet>
	);
}
