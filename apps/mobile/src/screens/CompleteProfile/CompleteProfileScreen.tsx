import { useIntl } from 'react-intl';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocales, getCalendars } from 'expo-localization';
import { StackNavigationProp } from '@react-navigation/stack';
import OnboardingTemplate from '../Templates/Onboarding/OnboardingTemplate';
import basicInfoMessages from './completeProfileMessages';
import Input from '@src/components/Input';
import UploadProfilePicture from '@src/components/UploadProfilePicture';
import { authService, analyticsService } from '@src/services';
import { validateName, validateUsername } from '@src/utils';
import { AuthStackParamList } from '@src/navigation/types';
import { useNotification } from '@src/hooks/useNotification';
import { useNavigation } from '@react-navigation/native';
import { Stack } from '@src/components';

type BasicInfoScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'CompleteProfile'>;

const CompleteProfileScreen = () => {
	const intl = useIntl();
	const { showSnackbar } = useNotification();
	const navigation = useNavigation<BasicInfoScreenNavigationProp>();
	const locales = useLocales();

	// State management
	const [name, setName] = useState('');
	const [username, setUsername] = useState('');
	const [profilePhotoUri, setProfilePhotoUri] = useState<string | null>(null);
	const [language, setLanguage] = useState<string>('');
	const [timezone, setTimezone] = useState<string>('');
	const [isLoading, setIsLoading] = useState(false);
	const [nameError, setNameError] = useState<string>('');
	const [usernameError, setUsernameError] = useState<string>('');
	const [isCheckingUsername, setIsCheckingUsername] = useState(false);
	const usernameCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null);
	const abortControllerRef = useRef<AbortController | null>(null);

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

	// Handler for username input changes with debounced API check
	const handleUsernameChange = useCallback((text: string) => {
		const lowercaseText = text.toLowerCase();
		setUsername(lowercaseText);
		setUsernameError('');

		// Cancel previous request
		if (abortControllerRef.current) {
			abortControllerRef.current.abort();
		}

		// Clear existing timeout
		if (usernameCheckTimeoutRef.current) {
			clearTimeout(usernameCheckTimeoutRef.current);
		}

		if (!lowercaseText.trim()) {
			setIsCheckingUsername(false);
			return;
		}

		// Client-side validation first
		const validation = validateUsername(lowercaseText);
		if (!validation.isValid) {
			setUsernameError(validation.error || 'Invalid username');
			setIsCheckingUsername(false);
			return;
		}

		// Debounce API call - wait 500ms after user stops typing
		setIsCheckingUsername(true);
		usernameCheckTimeoutRef.current = setTimeout(async () => {
			try {
				abortControllerRef.current = new AbortController();

				const result = await authService.checkUsernameAvailability(
					lowercaseText.trim(),
					abortControllerRef.current.signal,
				);

				if (result.success && result.available === false) {
					setUsernameError('This username is already taken');
				} else if (!result.success && result.error) {
					setUsernameError(result.error);
				}
			} catch (error: any) {
				if (error.name !== 'AbortError') {
					console.error('Username check failed:', error);
				}
			} finally {
				setIsCheckingUsername(false);
			}
		}, 500);
	}, []);

	useEffect(() => {
		return () => {
			if (usernameCheckTimeoutRef.current) {
				clearTimeout(usernameCheckTimeoutRef.current);
			}
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}
		};
	}, []);

	// Primary action handler - complete profile
	const handleCompleteProfile = useCallback(async () => {
		// Clear previous errors
		setNameError('');
		setUsernameError('');

		// Validate name
		const nameValidation = validateName(name);
		if (!nameValidation.isValid) {
			setNameError(nameValidation.error || 'Invalid name');
			return;
		}

		// Validate username
		const usernameValidation = validateUsername(username);
		if (!usernameValidation.isValid) {
			setUsernameError(usernameValidation.error || 'Invalid username');
			return;
		}

		setIsLoading(true);

		try {
			const result = await authService.completeProfile(
				name.trim(),
				username.trim(),
				language,
				timezone,
				profilePhotoUri || undefined,
			);
			if (result.success) {
				// Track profile completed successfully
				await analyticsService.track('onboarding_profile_completed', {
					has_profile_photo: !!profilePhotoUri,
					username_length: username.trim().length,
				});

				navigation.navigate('TermsConditions');
			} else {
				// Track profile completion failed
				await analyticsService.track('onboarding_profile_failed', {
					error_type: result.error || 'unknown_error',
				});

				showSnackbar('Error completing profile', { type: 'error' });
			}
		} catch (error) {
			// Track profile completion failed
			await analyticsService.track('onboarding_profile_failed', {
				error_type: 'network_error',
			});

			showSnackbar('Error completing profile:', { type: 'error' });
		} finally {
			setIsLoading(false);
		}
	}, [name, username, language, timezone, profilePhotoUri, showSnackbar, navigation]);

	// Check if form is valid
	const isFormValid =
		name.trim().length > 0 &&
		username.trim().length > 0 &&
		!nameError &&
		!usernameError &&
		!isCheckingUsername;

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
			onPress: () => navigation.goBack(),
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
			<Stack gap={'lg'} align="center" justify="center" style={{ width: '100%' }}>
				<Input
					value={username}
					onChangeText={handleUsernameChange}
					label="Username"
					leftIcon={{ name: 'at-outline' }}
					placeholder="Choose your username"
					error={usernameError}
				/>
				<Input
					value={name}
					onChangeText={handleNameChange}
					label={intl.formatMessage(basicInfoMessages.fullNameLabel)}
					placeholder={intl.formatMessage(basicInfoMessages.fullNamePlaceholder)}
					error={nameError}
				/>
			</Stack>
		</OnboardingTemplate>
	);
};
export default CompleteProfileScreen;
