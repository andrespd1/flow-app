import { useState, useCallback, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { Button, Icon } from '@src/components';
import { Container } from '@src/components/base/Container';
import { Column, Text } from '@src/components/base';
import { Stack } from '@src/components/base/Stack';
import { useTheme } from '@src/theme';
import { FormattedMessage } from 'react-intl';
import authMessages from './authMessages';
import PhoneInput, { PhoneValue } from '@src/components/PhoneInput';
import countryCodes from '@src/data/countryCodes.json';

const AuthScreen = () => {
	const { theme } = useTheme();

	// State
	const [phoneNumber, setPhoneNumber] = useState<PhoneValue>({ raw: '', formatted: '' });
	const [isPhoneValid, setIsPhoneValid] = useState(false);
	const [countryCode, setCountryCode] = useState(countryCodes?.[0]);

	// Event handlers
	const handlePhoneChange = useCallback((phoneValue: PhoneValue, isValid: boolean) => {
		setPhoneNumber(phoneValue);
		setIsPhoneValid(isValid);
	}, []);

	// Placeholder handlers for buttons
	const handleSendCode = useCallback(
		(method: string) => {
			// TODO: Implement OTP sending logic
			console.log('Send code to:', phoneNumber.raw);
		},
		[phoneNumber.raw],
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

			<Column align="center" justify="end" style={styles.buttonColumn} flex>
				<Button disabled={!isPhoneValid} onPress={() => handleSendCode('sms')}>
					<FormattedMessage {...authMessages.sendCodeBtn} />
				</Button>
				<Button variant="secondary" disabled={!isPhoneValid} onPress={() => handleSendCode('call')}>
					<FormattedMessage {...authMessages.callMe} />
				</Button>
				<Button variant="secondary" disabled={!isPhoneValid} onPress={() => handleSendCode('whatsapp')}>
					<FormattedMessage {...authMessages.sendViaWhatsapp} />
				</Button>
			</Column>
		</Container>
	);
};
export default AuthScreen;
