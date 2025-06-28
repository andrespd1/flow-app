import jwt from 'jsonwebtoken';
import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { sendOTP, validateOTP } from '@config/twilio-verifier';
import type { OTPChannel } from '@app-types/otp';

const JWT_SECRET = process.env.JWT_SECRET ?? '';
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN ?? '90d') as any;

if (!JWT_SECRET) {
	throw new Error('JWT_SECRET environment variable is required');
}

export interface AuthSendOTPRequest {
	phoneNumber: string;
	channel: OTPChannel;
}

export interface AuthSendOTPResponse {
	success: boolean;
	message?: string;
	error?: string;
}

export interface AuthVerifyOTPRequest {
	phoneNumber: string;
	code: string;
}

export interface AuthVerifyOTPResponse {
	success: boolean;
	token?: string;
	user?: {
		id: string;
		phoneNumber: string;
		name: string;
		profilePhotoUrl: string | null;
	};
	isNewUser?: boolean;
	error?: string;
}

export class AuthService {
	async sendOTP({
		phoneNumber,
		channel,
	}: AuthSendOTPRequest): Promise<AuthSendOTPResponse> {
		try {
			logger.info('Sending OTP request', {
				phoneNumber: phoneNumber.replace(/\d(?=\d{4})/g, '*'),
				channel,
			});

			const result = await sendOTP({
				to: phoneNumber,
				channel,
			});

			if (result.success) {
				await prisma.verificationCode.create({
					data: {
						phoneNumber,
						status: 'sent',
						twilioSid: result.sid,
					},
				});

				logger.info('OTP sent and logged to database', {
					phoneNumber: phoneNumber.replace(/\d(?=\d{4})/g, '*'),
					sid: result.sid,
				});

				return {
					success: true,
					message: 'OTP sent successfully',
				};
			} else {
				return {
					success: false,
					error: result.error,
				};
			}
		} catch (error: any) {
			logger.error('Error in sendOTP service', {
				error: error.message,
				phoneNumber: phoneNumber.replace(/\d(?=\d{4})/g, '*'),
			});

			return {
				success: false,
				error: 'Failed to send OTP',
			};
		}
	}

	async verifyOTP({
		phoneNumber,
		code,
	}: AuthVerifyOTPRequest): Promise<AuthVerifyOTPResponse> {
		try {
			logger.info('Verifying OTP', {
				phoneNumber: phoneNumber.replace(/\d(?=\d{4})/g, '*'),
			});

			const result = await validateOTP({
				to: phoneNumber,
				code,
			});

			if (!result.success) {
				return {
					success: false,
					error: result.error ?? 'Invalid verification code',
				};
			}

			await prisma.verificationCode.updateMany({
				where: {
					phoneNumber,
					status: 'sent',
				},
				data: {
					status: 'verified',
					verifiedAt: new Date(),
				},
			});

			let user = await prisma.user.findUnique({
				where: { phoneNumber },
			});

			let isNewUser = false;

			if (!user) {
				user = await prisma.user.create({
					data: {
						phoneNumber,
						name: '',
					},
				});
				isNewUser = true;
				logger.info('New user created', {
					userId: user.id,
					phoneNumber: phoneNumber.replace(/\d(?=\d{4})/g, '*'),
				});
			} else {
				logger.info('Existing user logged in', {
					userId: user.id,
					phoneNumber: phoneNumber.replace(/\d(?=\d{4})/g, '*'),
				});
			}

			const token = jwt.sign(
				{
					userId: user.id,
					phoneNumber: user.phoneNumber,
				},
				JWT_SECRET,
				{
					expiresIn: JWT_EXPIRES_IN,
					algorithm: 'HS256',
				},
			);

			return {
				success: true,
				token,
				user: {
					id: user.id,
					phoneNumber: user.phoneNumber,
					name: user.name,
					profilePhotoUrl: user.profilePhotoUrl,
				},
				isNewUser,
			};
		} catch (error: any) {
			logger.error('Error in verifyOTP service', {
				error: error.message,
				phoneNumber: phoneNumber.replace(/\d(?=\d{4})/g, '*'),
			});

			return {
				success: false,
				error: 'Failed to verify OTP',
			};
		}
	}
}

export const authService = new AuthService();
