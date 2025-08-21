import { defineMessages, useIntl } from 'react-intl';
import { useState, useEffect, useCallback } from 'react';
import { useLocales, getCalendars } from 'expo-localization';
import { StackNavigationProp } from '@react-navigation/stack';
import OnboardingTemplate from '../Templates/Onboarding/OnboardingTemplate';
import basicInfoMessages from './completeProfileMessages';
import Input from '@src/components/Input';
import UploadProfilePicture from '@src/components/UploadProfilePicture';
import { authService } from '@src/services';
import { validateName } from '@src/utils';
import { RootStackParamList } from '@src/navigation/AppNavigator';
import { useNotification } from '@src/hooks/useNotification';
import { useNavigation } from '@react-navigation/native';
// Messages
const SCOPE = 'flow.components.Input';
const messages = defineMessages({
	inputLabel: {
		id: `${SCOPE}.inputLabel`,
		defaultMessage: 'Full name',
	},
	inputPlaceholder: {
		id: `${SCOPE}.inputPlaceholder`,
		defaultMessage: 'Your full name here',
	},
});

type BasicInfoScreenNavigationProp = StackNavigationProp<RootStackParamList>;

const CompleteProfileScreen = () => {
	const intl = useIntl();
	const { showSnackbar } = useNotification();
	const navigation = useNavigation<BasicInfoScreenNavigationProp>();
	const locales = useLocales();

	// State management
	const [name, setName] = useState('');
	const [profilePhotoUri, setProfilePhotoUri] = useState<string | null>(null);
	const [language, setLanguage] = useState<string>('');
	const [timezone, setTimezone] = useState<string>('');
	const [isLoading, setIsLoading] = useState(false);
	const [nameError, setNameError] = useState<string>('');

	// Get device language and timezone
	useEffect(() => {
		try {
			// Get device language (e.g., "en-US")
			const deviceLanguage = locales[0]?.languageCode || 'en-US';
			setLanguage(deviceLanguage);

			// Get device timezone (e.g., "America/New_York")
			const calendars = getCalendars();
			const deviceTimezone = calendars[0]?.timeZone || 'UTC';
			setTimezone(deviceTimezone);
		} catch (error) {
			console.warn('Failed to get device locale info, using defaults:', error);
			setLanguage('en-US');
			setTimezone('UTC');
		}
	}, [locales]);

	// Handler for photo selection
	const handleImageSelected = useCallback((uri: string) => {
		setProfilePhotoUri(uri);
	}, []);

	// Handler for name input changes
	const handleNameChange = useCallback(
		(text: string) => {
			setName(text);
			// Clear error when user starts typing
			if (nameError) {
				setNameError('');
			}
		},
		[nameError],
	);

	// Primary action handler - complete profile
	const handleCompleteProfile = useCallback(async () => {
		// Clear previous errors
		setNameError('');

		// Validate name
		const nameValidation = validateName(name);
		if (!nameValidation.isValid) {
			setNameError(nameValidation.error || 'Invalid name');
			return;
		}

		setIsLoading(true);

		try {
			const result = await authService.completeProfile(
				name.trim(),
				language,
				timezone,
				profilePhotoUri || undefined,
			);
			console.log('Profile completion result:', result);

			if (result.success) {
				// TODO: Navigate to next screen
				// navigation.navigate('NextScreen');
				console.log('Profile completed successfully:', result.user);
			} else {
				showSnackbar('Error completing profile', { type: 'error' });
			}
		} catch (error) {
			showSnackbar('Error completing profile:', { type: 'error' });
		} finally {
			setIsLoading(false);
		}
	}, [name, language, timezone, profilePhotoUri]);

	// Check if form is valid
	const isFormValid = name.trim().length > 0 && !nameError;

	const primaryAction = {
		id: 1,
		label: basicInfoMessages.primaryAction,
		onPress: handleCompleteProfile,
		disabled: !isFormValid || isLoading,
		loading: isLoading,
		icon: { name: 'arrow-forward' },
	};

	const secondaryAction = [
		{
			id: 2,
			label: basicInfoMessages.secondaryAction,
			onPress: () => {
				navigation.goBack();
			},
			disabled: false,
			loading: false,
		},
	];
	return (
		<OnboardingTemplate
			icon={{ name: 'person-outline' }}
			title={basicInfoMessages.title}
			description={basicInfoMessages.description}
			primaryAction={primaryAction}
			secondaryActions={secondaryAction}
		>
			<UploadProfilePicture onImageSelected={handleImageSelected} />
			<Input
				value={name}
				onChangeText={handleNameChange}
				label={intl.formatMessage(messages.inputLabel)}
				placeholder={intl.formatMessage(messages.inputPlaceholder)}
				error={nameError}
			/>
		</OnboardingTemplate>
	);
};
export default CompleteProfileScreen;
