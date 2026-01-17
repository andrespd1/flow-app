import twilio from 'twilio';
import logger from './logger';
import type {
	SendOTPRequest,
	SendOTPResponse,
	ValidateOTPRequest,
	ValidateOTPResponse,
} from '@app-types/otp';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const serviceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

if (!accountSid || !authToken || !serviceSid) {
	throw new Error('Missing required Twilio environment variables');
}

const client = twilio(accountSid, authToken);
const twilioVerifier = client.verify.v2.services(serviceSid);

export const sendOTP = async ({
	to,
	channel,
	customMessage,
}: SendOTPRequest): Promise<SendOTPResponse> => {
	try {
		logger.info('Sending OTP', {
			to: to.replace(/\d(?=\d{4})/g, '*'),
			channel,
		});

		const verification = await twilioVerifier.verifications.create({
			to,
			channel,
			...(customMessage && { customMessage }),
		});

		logger.info('OTP sent successfully', {
			sid: verification.sid,
			status: verification.status,
			to: to.replace(/\d(?=\d{4})/g, '*'),
			channel,
		});

		return {
			success: true,
			sid: verification.sid,
		};
	} catch (error: any) {
		logger.error('Failed to send OTP', {
			error: error.message,
			code: error.code,
			status: error.status,
			to: to.replace(/\d(?=\d{4})/g, '*'),
			channel,
		});

		return {
			success: false,
			error: error.message ?? 'Failed to send OTP',
		};
	}
};

export const validateOTP = async ({
	to,
	code,
}: ValidateOTPRequest): Promise<ValidateOTPResponse> => {
	try {
		logger.info('Validating OTP', { to: to.replace(/\d(?=\d{4})/g, '*') });

		const verificationCheck = await twilioVerifier.verificationChecks.create({
			to,
			code,
		});

		const isValid = verificationCheck.status === 'approved';

		logger.info('OTP validation completed', {
			status: verificationCheck.status,
			valid: isValid,
			to: to.replace(/\d(?=\d{4})/g, '*'),
		});

		return {
			success: isValid,
			status: verificationCheck.status,
		};
	} catch (error: any) {
		logger.error('Failed to validate OTP', {
			error: error.message,
			code: error.code,
			status: error.status,
			to: to.replace(/\d(?=\d{4})/g, '*'),
		});

		return {
			success: false,
			error: error.message ?? 'Failed to validate OTP',
		};
	}
};

export const sendSMS = async (
	to: string,
	body: string,
): Promise<{ success: boolean; error?: string }> => {
	try {
		logger.info('Sending SMS', {
			to: to.replaceAll(/\d(?=\d{4})/g, '*'),
			bodyLength: body.length,
		});

		await client.messages.create({
			body,
			messagingServiceSid: process.env.TWILIO_MESSAGING_SERVICE_SID,
			to,
		});

		logger.info('SMS sent successfully', {
			to: to.replaceAll(/\d(?=\d{4})/g, '*'),
		});

		return { success: true };
	} catch (error: any) {
		logger.error('Failed to send SMS', {
			error: error.message,
			code: error.code,
			status: error.status,
			to: to.replaceAll(/\d(?=\d{4})/g, '*'),
		});

		return {
			success: false,
			error: error.message ?? 'Failed to send SMS',
		};
	}
};

export default twilioVerifier;
