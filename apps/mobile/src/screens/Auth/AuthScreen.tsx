import { useState, useCallback, useMemo } from 'react';
import { StyleSheet, Alert } from 'react-native';
import { Button, Icon } from '@src/components';
import { Container } from '@src/components/base/Container';
import { Stack, Text } from '@src/components/base';
import { useTheme } from '@src/theme';
import { FormattedMessage } from 'react-intl';
import authMessages from './authMessages';
import PhoneInput, { PhoneValue } from '@src/components/PhoneInput';
import countryCodes from '@src/data/countryCodes.json';
import { authService } from '@src/services';
import { OTPChannel } from '@flow/shared';

const AuthScreen = () => {
	const { theme } = useTheme();

	// State
	const [phoneNumber, setPhoneNumber] = useState<PhoneValue>({ raw: '', formatted: '' });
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

			setLoadingChannel(channel);
			try {
				const response = await authService.sendOTP(countryCode.code + phoneNumber.raw, channel);

				if (response.success) {
					Alert.alert('Success', response.data?.message || 'OTP sent successfully', [{ text: 'OK' }]);
				} else {
					Alert.alert('Error', response.error || 'Failed to send OTP', [{ text: 'OK' }]);
				}
			} catch (error) {
				Alert.alert('Error', 'Network error. Please try again.', [{ text: 'OK' }]);
			} finally {
				setLoadingChannel(null);
			}
		},
		[phoneNumber.raw, isPhoneValid, loadingChannel, countryCode.code],
	);

	// Memoized values
	const iconProps = useMemo(
		() => ({
			name: 'cellphone' as const,
			size: '4xl' as const,
			circle: { size: 60, color: theme.colors.primarySelected },
		}),
		[theme.colors.primarySelected],
	);

	// Styles
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					paddingHorizontal: theme.spacing['2xl'],
					paddingTop: theme.spacing['3xl'],
				},
				headerStack: {
					marginBottom: theme.spacing['4xl'],
				},
				buttonColumn: {
					paddingBottom: 40,
				},
			}),
		[theme.spacing],
	);

	return (
		<Container style={styles.container} centerHorizontal safeArea>
			<Stack gap="xl" style={styles.headerStack}>
				<Icon {...iconProps} />
				<Text weight="bold" size="6xl">
					<FormattedMessage {...authMessages.title} />
				</Text>
				<Text size="xl">
					<FormattedMessage {...authMessages.description} />
				</Text>
			</Stack>

			<PhoneInput
				value={phoneNumber}
				onChangeText={handlePhoneChange}
				selectedCountry={countryCode}
				onCountryChange={setCountryCode}
				countries={countryCodes}
			/>

			<Stack align="center" justify="end" gap={'xl'} style={styles.buttonColumn} flex>
				<Button
					disabled={!isPhoneValid || Boolean(loadingChannel && loadingChannel !== OTPChannel.SMS)}
					loading={loadingChannel === OTPChannel.SMS}
					onPress={() => handleSendCode(OTPChannel.SMS)}
				>
					<FormattedMessage {...authMessages.sendCodeBtn} />
				</Button>
				<Stack gap={0}>
					<Button
						variant="secondary"
						disabled={!isPhoneValid || Boolean(loadingChannel && loadingChannel !== OTPChannel.CALL)}
						loading={loadingChannel === OTPChannel.CALL}
						onPress={() => handleSendCode(OTPChannel.CALL)}
					>
						<FormattedMessage {...authMessages.callMe} />
					</Button>
					<Button
						variant="secondary"
						disabled={!isPhoneValid || Boolean(loadingChannel && loadingChannel !== OTPChannel.WHATSAPP)}
						loading={loadingChannel === OTPChannel.WHATSAPP}
						onPress={() => handleSendCode(OTPChannel.WHATSAPP)}
					>
						<FormattedMessage {...authMessages.sendViaWhatsapp} />
					</Button>
				</Stack>
			</Stack>
		</Container>
	);
};
export default AuthScreen;
