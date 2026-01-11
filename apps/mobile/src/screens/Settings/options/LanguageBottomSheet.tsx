import { useState, useCallback, useEffect } from 'react';
import { useIntl } from 'react-intl';
import { Stack, Button } from '@src/components';
import ActionOption from '@src/components/ActionOption';
import BottomSheet from '@src/components/BottomSheet';
import { useLanguage } from '@src/contexts/LanguageContext';
import { useNotification } from '@src/hooks/useNotification';
import { usersService } from '@src/services/usersService';
import { settingsMessages } from '../settingsMessages';

interface LanguageBottomSheetProps {
	visible: boolean;
	onClose: () => void;
}

type Locale = 'en' | 'es';

export default function LanguageBottomSheet({ visible, onClose }: Readonly<LanguageBottomSheetProps>) {
	const intl = useIntl();
	const { locale, setLocale } = useLanguage();
	const { showSnackbar } = useNotification();

	const [selectedLanguage, setSelectedLanguage] = useState<Locale>(locale);
	const [isUpdating, setIsUpdating] = useState(false);

	// Reset selected language when bottom sheet opens
	useEffect(() => {
		if (visible) {
			setSelectedLanguage(locale);
		}
	}, [visible, locale]);

	const handleLanguageUpdate = useCallback(async () => {
		if (selectedLanguage === locale) {
			onClose();
			return;
		}

		try {
			setIsUpdating(true);

			// Update local storage and context first for immediate UI update
			await setLocale(selectedLanguage);

			// Update backend in background
			const response = await usersService.updateProfile({ language: selectedLanguage });

			if (response.success) {
				showSnackbar(intl.formatMessage(settingsMessages.languageUpdateSuccess), { type: 'success' });
			} else {
				showSnackbar(intl.formatMessage(settingsMessages.languageUpdateError), { type: 'error' });
			}

			onClose();
		} catch (error) {
			showSnackbar(intl.formatMessage(settingsMessages.languageUpdateError), { type: 'error' });
		} finally {
			setIsUpdating(false);
		}
	}, [selectedLanguage, locale, setLocale, onClose, showSnackbar, intl]);

	const isUpdateDisabled = selectedLanguage === locale || isUpdating;

	return (
		<BottomSheet
			visible={visible}
			onClose={onClose}
			title={intl.formatMessage(settingsMessages.languageBottomSheetTitle)}
			description={intl.formatMessage(settingsMessages.languageBottomSheetDescription)}
			minHeight={0.5}
			maxHeight={0.55}
			isExpandable={false}
		>
			<Stack gap="md" style={{ paddingTop: 24 }}>
				<ActionOption
					label={intl.formatMessage(settingsMessages.languageEnglish)}
					selected={selectedLanguage === 'en'}
					onPress={() => setSelectedLanguage('en')}
				/>
				<ActionOption
					label={intl.formatMessage(settingsMessages.languageSpanish)}
					selected={selectedLanguage === 'es'}
					onPress={() => setSelectedLanguage('es')}
				/>
			</Stack>

			<Stack gap="md" style={{ paddingTop: 32 }} align="center">
				<Button
					variant="primary"
					onPress={handleLanguageUpdate}
					disabled={isUpdateDisabled}
					loading={isUpdating}
				>
					{intl.formatMessage(settingsMessages.languageUpdate)}
				</Button>

				<Button onPress={onClose} variant="secondary" disabled={isUpdating}>
					{intl.formatMessage(settingsMessages.languageCancel)}
				</Button>
			</Stack>
		</BottomSheet>
	);
}
