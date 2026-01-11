import { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';
import { useIntl } from 'react-intl';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sentry from '@sentry/react-native';
import { Stack, Text, SlideToConfirm } from '@src/components';
import BottomSheet from '@src/components/BottomSheet';
import { useTheme } from '@src/theme';
import { useAuth } from '@src/contexts/AuthContext';
import { usersService } from '@src/services/usersService';
import { resetLogoutFlag } from '@src/services/api';
import { JWT_TOKEN_KEY, USER_LANGUAGE_KEY, OPTIMISTIC_MISSIONS_KEY } from '@src/constants';
import { settingsMessages } from '../settingsMessages';
import { ProfileStackParamList } from '@src/navigation/types';

interface DeleteAccountBottomSheetProps {
	visible: boolean;
	onClose: () => void;
}

type SettingsScreenNavigationProp = StackNavigationProp<ProfileStackParamList, 'Settings'>;

export default function DeleteAccountBottomSheet({
	visible,
	onClose,
}: Readonly<DeleteAccountBottomSheetProps>) {
	const intl = useIntl();
	const { theme } = useTheme();
	const navigation = useNavigation<SettingsScreenNavigationProp>();
	const { setUser } = useAuth();
	const [isDeletingAccount, setIsDeletingAccount] = useState(false);

	const performDeleteAccount = useCallback(async () => {
		try {
			setIsDeletingAccount(true);

			const response = await usersService.deleteAccount();

			if (response.success) {
				await SecureStore.deleteItemAsync(JWT_TOKEN_KEY);
				await AsyncStorage.multiRemove([USER_LANGUAGE_KEY, OPTIMISTIC_MISSIONS_KEY]);

				setUser(null);
				Sentry.setUser(null);

				onClose();

				navigation.dispatch(
					CommonActions.reset({
						index: 0,
						routes: [{ name: 'Auth', params: { screen: 'Welcome' } }],
					}),
				);
			} else if (response.httpStatus === 400 && response.error?.includes('ALREADY_DELETED')) {
				Alert.alert(
					intl.formatMessage(settingsMessages.deleteAccountError),
					intl.formatMessage(settingsMessages.deleteAccountAlreadyDeleted),
				);
			} else {
				Alert.alert(
					intl.formatMessage(settingsMessages.deleteAccountError),
					response.error || intl.formatMessage(settingsMessages.deleteAccountErrorMessage),
				);
			}
		} catch (error) {
			console.error('Failed to delete account:', error);
			Alert.alert(
				intl.formatMessage(settingsMessages.deleteAccountError),
				intl.formatMessage(settingsMessages.deleteAccountErrorMessage),
			);
		} finally {
			setIsDeletingAccount(false);
			resetLogoutFlag();
		}
	}, [intl, navigation, onClose, setUser]);

	const handleSlideConfirm = useCallback(() => {
		Alert.alert(
			intl.formatMessage(settingsMessages.deleteAccountFinalConfirmTitle),
			intl.formatMessage(settingsMessages.deleteAccountFinalConfirmMessage),
			[
				{
					text: intl.formatMessage(settingsMessages.deleteAccountFinalCancel),
					style: 'cancel',
					onPress: onClose,
				},
				{
					text: intl.formatMessage(settingsMessages.deleteAccountFinalConfirm),
					style: 'destructive',
					onPress: performDeleteAccount,
				},
			],
		);
	}, [intl, onClose, performDeleteAccount]);

	return (
		<BottomSheet
			visible={visible}
			onClose={onClose}
			title={intl.formatMessage(settingsMessages.deleteAccountConfirmTitle)}
			icon={{ name: 'trash-outline' }}
			minHeight={0.5}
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
					onConfirm={handleSlideConfirm}
					text={intl.formatMessage(settingsMessages.deleteAccountSlide)}
					loading={isDeletingAccount}
				/>
			</View>
		</BottomSheet>
	);
}
