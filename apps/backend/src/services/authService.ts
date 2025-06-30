import jwt from 'jsonwebtoken';
import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { sendOTP, validateOTP } from '@config/twilio-verifier';
import type {
	OTPChannel,
	SendOTPResponse,
	VerifyOTPResponse,
	CompleteProfileResponse,
} from '@flow/shared';

const JWT_SECRET = process.env.JWT_SECRET ?? '';
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN ?? '90d') as any;

if (!JWT_SECRET) {
	throw new Error('JWT_SECRET environment variable is required');
}

export class AuthService {
	private validatePhoneNumber(phoneNumber: string): { isValid: boolean; error?: string } {
		if (!phoneNumber) {
			return { isValid: false, error: 'Phone number is required' };
		}

		// Must start with +
		if (!phoneNumber.startsWith('+')) {
			return { isValid: false, error: 'Phone number must include country calling code (e.g., +57310769170)' };
		}

		// Remove + for further validation
		const numberWithoutPlus = phoneNumber.slice(1);

		// Must contain only digits after +
		if (!/^\d+$/.test(numberWithoutPlus)) {
			return { isValid: false, error: 'Phone number can only contain digits after the + symbol' };
		}

		// Must be between 8 and 15 digits (international standard)
		if (numberWithoutPlus.length < 8 || numberWithoutPlus.length > 15) {
			return { isValid: false, error: 'Phone number must be between 8 and 15 digits long' };
		}

		// Valid country codes start with 1-9 (no country code starts with 0)
		if (numberWithoutPlus.startsWith('0')) {
			return { isValid: false, error: 'Invalid country calling code' };
		}

		return { isValid: true };
	}

	async sendOTP(
		phoneNumber: string,
		channel: OTPChannel,
	): Promise<SendOTPResponse> {
		try {
			// Validate phone number format
			const validation = this.validatePhoneNumber(phoneNumber);
			if (!validation.isValid) {
				return {
					success: false,
					error: validation.error!,
				};
			}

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

	async verifyOTP(
		phoneNumber: string,
		code: string,
	): Promise<VerifyOTPResponse> {
		try {
			// Validate phone number format
			const validation = this.validatePhoneNumber(phoneNumber);
			if (!validation.isValid) {
				return {
					success: false,
					error: validation.error!,
				};
			}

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

	async completeProfile(
		userId: string,
		name: string,
	): Promise<CompleteProfileResponse> {
		try {
			const trimmedName = name.trim();

			if (!trimmedName) {
				return {
					success: false,
					error: 'Name is required',
				};
			}

			if (trimmedName.length < 2) {
				return {
					success: false,
					error: 'Name must be at least 2 characters long',
				};
			}

			if (trimmedName.length > 50) {
				return {
					success: false,
					error: 'Name must be less than 50 characters',
				};
			}

			if (!/^[a-zA-Z\s\u00C0-\u017F\u1E00-\u1EFF]+$/.test(trimmedName)) {
				return {
					success: false,
					error: 'Name can only contain letters and spaces',
				};
			}

			const user = await prisma.user.findUnique({
				where: { id: userId },
			});

			if (!user) {
				return {
					success: false,
					error: 'User not found',
				};
			}

			if (user.name && user.name.trim() !== '') {
				return {
					success: false,
					error: 'Profile already completed',
				};
			}

			const updatedUser = await prisma.user.update({
				where: { id: userId },
				data: { name: trimmedName },
			});

			logger.info('User profile completed', {
				userId: user.id,
				phoneNumber: user.phoneNumber.replace(/\d(?=\d{4})/g, '*'),
			});

			return {
				success: true,
				user: {
					id: updatedUser.id,
					phoneNumber: updatedUser.phoneNumber,
					name: updatedUser.name,
					profilePhotoUrl: updatedUser.profilePhotoUrl,
				},
			};
		} catch (error: any) {
			logger.error('Error in completeProfile service', {
				error: error.message,
				userId,
			});

			return {
				success: false,
				error: 'Failed to complete profile',
			};
		}
	}
}

export const authService = new AuthService();
