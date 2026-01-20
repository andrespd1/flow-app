import { StyleSheet, TextInput, TouchableOpacity, Dimensions } from 'react-native';
import { Stack, Text } from './base';
import { useMemo, useRef, useEffect, useState } from 'react';
import { useTheme } from '@src/theme';
import { defineMessages, FormattedMessage, MessageDescriptor, useIntl } from 'react-intl';
import { OTPChannel } from '@flow/shared';
import { useNavigation } from '@react-navigation/native';
import BottomSheet from './BottomSheet';
import ActionOption from './ActionOption';
import { useNotification } from '@src/hooks/useNotification';
import { authService } from '@src/services';

interface CodeVerificationProps {
	value: string;
	onChangeText: (code: string) => void;
	length?: number;
	onComplete?: (value: boolean) => void;
	error?: string;
	disabled?: boolean;
	autoFocus?: boolean;
	phoneNumber: string;
	channel?: OTPChannel;
}

interface ResendItemProps {
	label: MessageDescriptor;
	value: OTPChannel;
}

const SCOPE = 'flow.components.CodeVerification';
const messages = defineMessages({
	resendAvailable: {
		id: `${SCOPE}.resendAvailable`,
		defaultMessage: "Didn't receive the code?",
	},
	sendAgainLink: {
		id: `${SCOPE}.sendAgainLink`,
		defaultMessage: 'Send again',
	},
	resendTimer: {
		id: `${SCOPE}.resendTimer`,
		defaultMessage: "Didn't receive the code? Send again in {timeLeft}",
	},
	maxAttemptsReached: {
		id: `${SCOPE}.maxAttemptsReached`,
		defaultMessage: 'Maximum resend attempts reached. Please try again later.',
	},
	wrongNumber: {
		id: `${SCOPE}.wrongNumber`,
		defaultMessage: 'Wrong number?',
	},
	editPhoneNumber: {
		id: `${SCOPE}.editPhoneNumber`,
		defaultMessage: 'Edit phone number',
	},
	resendOtpTitle: {
		id: `${SCOPE}.resendOtp`,
		defaultMessage: 'How should we resend your code?',
	},
	sms: {
		id: `${SCOPE}.sms`,
		defaultMessage: 'SMS',
	},
	call: {
		id: `${SCOPE}.call`,
		defaultMessage: 'Call',
	},
	whatsapp: {
		id: `${SCOPE}.whatsapp`,
		defaultMessage: 'Whatsapp',
	},
	otpSentSuccess: {
		id: `${SCOPE}.otpSentSuccess`,
		defaultMessage: 'Verification code sent successfully',
	},
	otpSendError: {
		id: `${SCOPE}.otpSendError`,
		defaultMessage: 'Failed to send verification code. Please try again.',
	},
});

const resendMethods: Array<ResendItemProps> = [
	{ label: messages.sms, value: OTPChannel.SMS },
	// TODO: Enable when implemented
	// { label: messages.call, value: OTPChannel.CALL },
	// { label: messages.whatsapp, value: OTPChannel.WHATSAPP },
];

const timerDurations = [30, 60, 90];

// Get screen width for responsive sizing
const screenWidth = Dimensions.get('window').width;

// Calculate responsive digit container size (width & height only)
const getResponsiveDigitSize = () => {
	const baseWidth = 46; // Current container width
	const baseHeight = 52; // Current container height
	const baseScreenWidth = 390;

	// Scale based on screen width with reasonable limits
	const scale = Math.min(Math.max(screenWidth / baseScreenWidth, 0.9), 1.35);

	return {
		width: Math.round(baseWidth * scale),
		height: Math.round(baseHeight * scale),
	};
};

// Utility functions extracted outside component to prevent recreation
const formatTime = (seconds: number) => {
	const minutes = Math.floor(seconds / 60);
	const remainingSeconds = seconds % 60;
	return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const renderResendMethodOptions = (
	{ label, value }: ResendItemProps,
	handleResend: (method: OTPChannel) => Promise<void>,
	intl: ReturnType<typeof useIntl>,
) => (
	<ActionOption
		key={value}
		label={intl.formatMessage(label)}
		onPress={() => handleResend(value)}
		marginBottom={8}
	/>
);

const CodeVerification = ({
	value = '',
	onChangeText,
	length = 6,
	onComplete,
	error = '',
	disabled = false,
	autoFocus = true,
	phoneNumber,
}: CodeVerificationProps) => {
	const { theme } = useTheme();
	const intl = useIntl();
	const navigation = useNavigation();
	const { showSnackbar } = useNotification();
	const inputRefs = useRef<(TextInput | null)[]>([]);

	// Timer state for resend functionality
	const [timeLeft, setTimeLeft] = useState(timerDurations[0]);
	const [attempts, setAttempts] = useState(0);
	const [canResend, setCanResend] = useState(false);
	const [isResendListOpen, setIsResendListOpen] = useState(false);

	// Get responsive digit size
	const responsiveDigitSize = useMemo(() => getResponsiveDigitSize(), []);

	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					width: '100%',
				},
				digit: {
					width: responsiveDigitSize.width,
					height: responsiveDigitSize.height,
					backgroundColor: theme.colors.inputBackground,
					borderWidth: 1,
					borderRadius: 12,
					overflow: 'hidden',
					fontSize: 20,
					textAlign: 'center',
					color: theme.colors.inputText,
					fontFamily: theme.typography.weights.semibold,
					opacity: disabled ? 0.5 : 1,
				},
				messageContainer: {
					paddingLeft: 8,
					paddingTop: 8,
				},
				subtext: {
					fontSize: 14,
					color: theme.colors.textSecondary,
					lineHeight: 20,
					flexWrap: 'wrap',
				},
				resendLink: {
					color: theme.colors.primary,
					textDecorationLine: 'underline',
					fontSize: 14,
					lineHeight: 20,
				},
				errorText: {
					color: theme.colors.error,
					marginTop: 4,
					paddingLeft: 16,
					fontSize: theme.typography.sizes.base,
				},
			}),
		[theme, responsiveDigitSize],
	);

	useEffect(() => {
		if (autoFocus && inputRefs.current[0]) {
			inputRefs.current[0].focus();
		}
	}, [autoFocus]);

	useEffect(() => {
		if (onComplete) {
			onComplete(value.length === length);
		}
	}, [value, length, onComplete]);

	// Timer effect
	useEffect(() => {
		if (timeLeft > 0) {
			const timer = setTimeout(() => {
				setTimeLeft(timeLeft - 1);
			}, 1000);
			return () => clearTimeout(timer);
		} else {
			setCanResend(true);
		}
	}, [timeLeft]);

	useEffect(() => {
		if (!value && error) inputRefs.current?.[0]?.focus();
	}, [value, error]);

	const handleResend = async (method: OTPChannel) => {
		if (!canResend || attempts >= 3 || !phoneNumber) return;

		try {
			const result = await authService.sendOTP(phoneNumber, method);

			if (result.success) {
				const newAttempts = attempts + 1;
				setAttempts(newAttempts);
				showSnackbar(intl.formatMessage(messages.otpSentSuccess), {
					type: 'success',
				});

				setCanResend(false);
				if (newAttempts < 3) {
					setTimeLeft(timerDurations[newAttempts]);
				}
			} else {
				showSnackbar(intl.formatMessage(messages.otpSendError), {
					type: 'error',
				});
			}
		} catch (error) {
			console.error('Failed to resend OTP:', error);
			showSnackbar(intl.formatMessage(messages.otpSendError), {
				type: 'error',
			});
		} finally {
			setIsResendListOpen(false);
		}
	};

	const renderResendMessage = () => {
		if (attempts >= 3) {
			return (
				<Text style={styles.subtext}>
					<FormattedMessage {...messages.maxAttemptsReached} />
				</Text>
			);
		}

		if (canResend) {
			return (
				<Stack direction="horizontal" align="center" gap="xs">
					<Text style={styles.subtext}>
						<FormattedMessage {...messages.resendAvailable} />
					</Text>
					<TouchableOpacity onPress={() => setIsResendListOpen(true)}>
						<Text style={[styles.subtext, styles.resendLink]}>
							<FormattedMessage {...messages.sendAgainLink} />
						</Text>
					</TouchableOpacity>
				</Stack>
			);
		}

		return (
			<Text style={styles.subtext}>
				<FormattedMessage {...messages.resendTimer} values={{ timeLeft: formatTime(timeLeft) }} />
			</Text>
		);
	};

	const handleChangeText = (text: string, index: number) => {
		if (!onChangeText || value.length + text.length > length) return;

		text = text.replaceAll(/\D/g, '').slice(0, length);
		// Handle paste of multiple characters
		if (text.length > 1) {
			onChangeText(text);
			// Focus the next empty input or last input
			const nextIndex = Math.min(text.length, length - 1);
			inputRefs.current[nextIndex]?.focus();
			return;
		}

		const newValue = value.split('');
		newValue[index] = text;
		const updatedValue = newValue.join('').slice(0, length);

		onChangeText(updatedValue);

		// Auto-advance to next input
		if (text && index < length - 1) {
			inputRefs.current[index + 1]?.focus();
		}
	};

	const handleKeyPress = (key: string, index: number) => {
		if (key === 'Backspace' && !value[index] && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}
	};

	const getBorderColor = (value: string) => {
		if (error) return theme.colors.inputErrorBorder;
		if (value) return theme.colors.inputFocusBorder;
		return theme.colors.inputBorder;
	};

	return (
		<>
			<BottomSheet
				title={intl.formatMessage(messages.resendOtpTitle)}
				visible={isResendListOpen}
				onClose={() => setIsResendListOpen(false)}
				isExpandable={false}
			>
				{resendMethods.map((method) => renderResendMethodOptions(method, handleResend, intl))}
			</BottomSheet>
			<Stack gap={0}>
				<Stack direction="horizontal" gap="md">
					{Array.from({ length }, (_, index) => (
						<TextInput
							key={index}
							ref={(ref) => {
								inputRefs.current[index] = ref;
							}}
							style={[styles.digit, { borderColor: getBorderColor(value[index]) }]}
							value={value[index] || ''}
							onChangeText={(text) => handleChangeText(text, index)}
							onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
							keyboardType="numeric"
							placeholder="-"
							placeholderTextColor={theme.colors.textPlaceholder}
							editable={!disabled}
							maxLength={length}
							selectTextOnFocus
							returnKeyType="done"
						/>
					))}
				</Stack>
				{Boolean(error) && <Text style={styles.errorText}>{error}</Text>}
				<Stack gap="xs" style={styles.messageContainer}>
					{renderResendMessage()}
					<Stack direction="horizontal" align="center" gap="xs">
						<Text style={styles.subtext}>
							<FormattedMessage {...messages.wrongNumber} values={{ phoneNumber }} />
						</Text>
						<TouchableOpacity onPress={() => navigation.canGoBack() && navigation.goBack()}>
							<Text style={[styles.subtext, styles.resendLink]}>
								<FormattedMessage {...messages.editPhoneNumber} />
							</Text>
						</TouchableOpacity>
					</Stack>
				</Stack>
			</Stack>
		</>
	);
};
export default CodeVerification;
