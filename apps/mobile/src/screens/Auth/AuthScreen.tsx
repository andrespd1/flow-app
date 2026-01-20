import { useState, useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import authMessages from './authMessages';
import OnboardingTemplate from '@src/screens/Templates/Onboarding/OnboardingTemplate';
import PhoneInput, { PhoneValue } from '@src/components/PhoneInput';
import countryCodes from '@src/data/countryCodes.json';
import { authService, analyticsService } from '@src/services';
import { OTPChannel } from '@flow/shared';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '@src/navigation/types';

type AuthScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'UserAuth'>;

const AuthScreen = () => {
	const navigation = useNavigation<AuthScreenNavigationProp>();

	// State
	const [phoneNumber, setPhoneNumber] = useState<PhoneValue>({
		raw: '',
		formatted: '',
		formattedWithCountryCode: '',
	});
	const [isPhoneValid, setIsPhoneValid] = useState(false);
	const [countryCode, setCountryCode] = useState(countryCodes?.[0]);
	const [loadingChannel, setLoadingChannel] = useState<OTPChannel | null>(null);

	// Event handlers
	const handlePhoneChange = useCallback((phoneValue: PhoneValue, isValid: boolean) => {
		setPhoneNumber(phoneValue);
		setIsPhoneValid(isValid);
	}, []);

	// OTP sending handler
	const handleSendCode = useCallback(
		async (channel: OTPChannel) => {
			if (!isPhoneValid || !phoneNumber.raw || loadingChannel) return;

			// Track phone submitted
			await analyticsService.track('onboarding_phone_submitted', {
				country_code: countryCode.code,
				otp_channel: channel,
			});

			setLoadingChannel(channel);
			try {
				const response = await authService.sendOTP(countryCode.code + phoneNumber.raw, channel);

				if (response.success) {
					// Track OTP sent successfully
					await analyticsService.track('onboarding_otp_sent', {
						otp_channel: channel,
					});

					navigation.navigate('ValidateOtp', {
						phoneNumber: {
							raw: countryCode.code + phoneNumber.raw,
							formatted: phoneNumber.formattedWithCountryCode,
						},
					});
				} else {
					// Track OTP failed
					await analyticsService.track('onboarding_otp_failed', {
						error_type: response.error || 'unknown_error',
						otp_channel: channel,
					});

					Alert.alert('Error', response.error || 'Failed to send OTP', [{ text: 'OK' }]);
				}
			} catch (error) {
				// Track OTP failed
				await analyticsService.track('onboarding_otp_failed', {
					error_type: 'network_error',
					otp_channel: channel,
				});

				Alert.alert('Error', 'Network error. Please try again.', [{ text: 'OK' }]);
			} finally {
				setLoadingChannel(null);
			}
		},
		[
			phoneNumber.raw,
			phoneNumber.formattedWithCountryCode,
			isPhoneValid,
			loadingChannel,
			countryCode.code,
			navigation,
		],
	);

	// Memoized configurations for OnboardingTemplate
	const iconConfig = useMemo(
		() => ({
			name: 'phone-portrait-outline' as const,
		}),
		[],
	);

	const primaryAction = useMemo(
		() => ({
			id: 1,
			label: authMessages.sendCodeBtn,
			onPress: () => handleSendCode(OTPChannel.SMS),
			disabled: !isPhoneValid || Boolean(loadingChannel && loadingChannel !== OTPChannel.SMS),
			loading: loadingChannel === OTPChannel.SMS,
		}),
		[isPhoneValid, loadingChannel, handleSendCode],
	);

	const secondaryActions = useMemo(
		() => [
			// TODO: Enable when implemented
			// {
			// 	id: 2,
			// 	label: authMessages.callMe,
			// 	onPress: () => handleSendCode(OTPChannel.CALL),
			// 	disabled: !isPhoneValid || Boolean(loadingChannel && loadingChannel !== OTPChannel.CALL),
			// 	loading: loadingChannel === OTPChannel.CALL,
			// },
			// {
			// 	id: 3,
			// 	label: authMessages.sendViaWhatsapp,
			// 	onPress: () => handleSendCode(OTPChannel.WHATSAPP),
			// 	disabled: !isPhoneValid || Boolean(loadingChannel && loadingChannel !== OTPChannel.WHATSAPP),
			// 	loading: loadingChannel === OTPChannel.WHATSAPP,
			// },
		],
		[isPhoneValid, loadingChannel, handleSendCode],
	);

	return (
		<OnboardingTemplate
			icon={iconConfig}
			title={authMessages.title}
			description={authMessages.description}
			primaryAction={primaryAction}
			secondaryActions={secondaryActions}
		>
			<PhoneInput
				value={phoneNumber}
				onChangeText={handlePhoneChange}
				selectedCountry={countryCode}
				onCountryChange={setCountryCode}
				countries={countryCodes}
			/>
		</OnboardingTemplate>
	);
};
export default AuthScreen;
