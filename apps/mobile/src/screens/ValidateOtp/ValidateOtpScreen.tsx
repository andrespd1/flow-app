import { useState, useEffect, useCallback } from 'react';
import OnboardingTemplate from '@src/screens/Templates/Onboarding/OnboardingTemplate';
import validateOtpMessages from './validateOtpMessages';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '@src/navigation/AppNavigator';
import { StackNavigationProp } from '@react-navigation/stack';
import CodeVerification from '@src/components/CodeVerification';
import { authService } from '@src/services';

type ValidateOtpScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Welcome'>;
type ValidateOtpScreenRouteProp = RouteProp<RootStackParamList, 'ValidateOtp'>;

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
			navigation.navigate('Auth');
		}
	}, [phoneNumber, navigation]);

	// Handle OTP verification
	const handleVerifyOTP = useCallback(async () => {
		if (!isCodeValid || !phoneNumber.raw || !otpCode || isLoading) return;

		setIsLoading(true);
		setError('');

		try {
			const response = await authService.verifyOTP(phoneNumber.raw, otpCode);

			if (response.success) {
				// Store JWT token if provided
				if (response.token) {
					//TODO: Implement save token and navigate to next screen
					console.log('JWT Token received:', response.token);
				}
				console.log('OTP verified successfully:', response.user);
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

	const handleGoBack = useCallback(() => {
		navigation.goBack();
	}, [navigation]);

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
			onPress: handleGoBack,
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
