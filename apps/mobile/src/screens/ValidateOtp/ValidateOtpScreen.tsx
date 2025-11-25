import { useState, useEffect, useCallback } from 'react';
import OnboardingTemplate from '@src/screens/Templates/Onboarding/OnboardingTemplate';
import validateOtpMessages from './validateOtpMessages';
import { useNavigation, useRoute, RouteProp, CommonActions } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import CodeVerification from '@src/components/CodeVerification';
import { authService } from '@src/services';
import * as SecureStore from 'expo-secure-store';
import { JWT_TOKEN_KEY } from '@src/constants';
import { AuthStackParamList } from '@src/navigation/types';

type ValidateOtpScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'ValidateOtp'>;
type ValidateOtpScreenRouteProp = RouteProp<AuthStackParamList, 'ValidateOtp'>;

const ValidateOtpScreen = () => {
	const navigation = useNavigation<ValidateOtpScreenNavigationProp>();
	const route = useRoute<ValidateOtpScreenRouteProp>();
	const [otpCode, setOtpCode] = useState('');
	const [isCodeValid, setIsCodeValid] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');

	// Get phone number from route params with fallback
	const { phoneNumber = { raw: '', formatted: '' } } = route.params || {};

	// Navigation guard: redirect if no valid phone number (unauthorized access)
	useEffect(() => {
		if (!phoneNumber.raw || !phoneNumber.formatted) {
			// Redirect to Auth screen if accessed without proper params
			navigation.navigate('UserAuth');
		}
	}, [phoneNumber, navigation]);

	// Handle OTP verification
	const handleVerifyOTP = useCallback(async () => {
		if (!isCodeValid || !phoneNumber.raw || !otpCode || isLoading) return;

		setIsLoading(true);
		setError('');
		try {
			const response = await authService.verifyOTP(phoneNumber.raw, otpCode);
			if (response.success && response.token) {
				await SecureStore.setItemAsync(JWT_TOKEN_KEY, response.token);
				if (response.isProfileComplete && response.termsAcceptedAtUtc) {
					const rootNavigation = navigation.getParent();
					if (rootNavigation) {
						rootNavigation.dispatch(
							CommonActions.reset({
								index: 0,
								routes: [{ name: 'Main' }],
							}),
						);
					}
				} else if (response.isProfileComplete) {
					navigation.navigate('TermsConditions');
				} else {
					navigation.navigate('CompleteProfile');
				}
			} else {
				setError(response.error || 'Verification failed');
				setOtpCode(''); // Clear code on error
			}
		} catch (error) {
			console.error('Verification error:', error);
			setError('Network error. Please try again.');
			setOtpCode(''); // Clear code on error
		} finally {
			setIsLoading(false);
		}
	}, [isCodeValid, phoneNumber.raw, otpCode, isLoading]);

	// Extract event handlers to prevent recreation
	const handleCodeChange = useCallback(
		(code: string) => {
			setOtpCode(code);
			if (error) setError('');
		},
		[error],
	);

	const handleCodeComplete = useCallback(
		(isComplete: boolean) => {
			setIsCodeValid(isComplete);
		},
		[setIsCodeValid],
	);

	const primaryAction = {
		id: 1,
		label: validateOtpMessages.primaryAction,
		onPress: handleVerifyOTP,
		disabled: !isCodeValid || isLoading,
		loading: isLoading,
	};

	const secondaryAction = [
		{
			id: 2,
			label: validateOtpMessages.secondaryAction,
			onPress: () => navigation.goBack(),
			disabled: false,
			loading: false,
		},
	];

	return (
		<OnboardingTemplate
			icon={{ name: 'key-outline' }}
			title={validateOtpMessages.title}
			description={validateOtpMessages.description}
			descriptionValues={{ phoneNumber: phoneNumber.formatted }}
			primaryAction={primaryAction}
			secondaryActions={secondaryAction}
		>
			<CodeVerification
				value={otpCode}
				onChangeText={handleCodeChange}
				phoneNumber={phoneNumber.raw}
				onComplete={handleCodeComplete}
				error={error}
			/>
		</OnboardingTemplate>
	);
};
export default ValidateOtpScreen;
