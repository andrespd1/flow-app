import jwt from 'jsonwebtoken';
import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { sendOTP, validateOTP } from '@config/twilio-verifier';
import { validatePhoneNumber, validateLanguageCode } from '@utilities';
import type { UpdateProfileRequestBody } from '@flow/shared/requests';
import type {
	SimpleResponse,
	VerifyOTPResponse,
	CompleteProfileResponse,
	UpdateProfileResponse,
} from '@flow/shared/responses';
import type { OTPChannel } from '@flow/shared/enums';
import {
	AUTH_ERRORS,
	USER_ERRORS,
	VALIDATION_ERRORS,
	SUCCESS_MESSAGES,
	OPERATION_ERRORS,
} from '@constants/messages';

const JWT_SECRET = process.env.JWT_SECRET ?? '';
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN ?? '90d') as any;

if (!JWT_SECRET) {
	throw new Error('JWT_SECRET environment variable is required');
}

export class AuthService {
	async sendOTP(
		phoneNumber: string,
		channel: OTPChannel,
	): Promise<SimpleResponse> {
		try {
			// Validate phone number format
			const validation = validatePhoneNumber(phoneNumber);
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
					message: SUCCESS_MESSAGES.OTP_SENT,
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
				error: OPERATION_ERRORS.FAILED_TO_SEND,
			};
		}
	}

	async verifyOTP(
		phoneNumber: string,
		code: string,
	): Promise<VerifyOTPResponse> {
		try {
			// Validate phone number format
			const validation = validatePhoneNumber(phoneNumber);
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
					error: result.error ?? AUTH_ERRORS.INVALID_VERIFICATION_CODE,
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
				error: OPERATION_ERRORS.FAILED_TO_GET,
			};
		}
	}

	async completeProfile(
		userId: string,
		name: string,
		language: string,
		timezone: string,
	): Promise<CompleteProfileResponse> {
		try {
			const trimmedName = name.trim();

			if (!trimmedName) {
				return {
					success: false,
					error: VALIDATION_ERRORS.NAME_REQUIRED,
				};
			}

			// Validate language code
			const languageValidation = validateLanguageCode(language);
			if (!languageValidation.isValid) {
				return {
					success: false,
					error: languageValidation.error!,
				};
			}

			if (trimmedName.length < 2) {
				return {
					success: false,
					error: USER_ERRORS.NAME_TOO_SHORT,
				};
			}

			if (trimmedName.length > 50) {
				return {
					success: false,
					error: USER_ERRORS.NAME_TOO_LONG,
				};
			}

			if (!/^[a-zA-Z\s\u00C0-\u017F\u1E00-\u1EFF]+$/.test(trimmedName)) {
				return {
					success: false,
					error: USER_ERRORS.NAME_INVALID_CHARACTERS,
				};
			}

			const user = await prisma.user.findUnique({
				where: { id: userId },
			});

			if (!user) {
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			if (user.name && user.name.trim() !== '') {
				return {
					success: false,
					error: AUTH_ERRORS.PROFILE_ALREADY_COMPLETED,
				};
			}

			const updateData: any = {
				name: trimmedName,
				language: language.trim(),
				timezone: timezone.trim(),
			};

			const updatedUser = await prisma.user.update({
				where: { id: userId },
				data: updateData,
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
				error: OPERATION_ERRORS.FAILED_TO_COMPLETE_PROFILE,
			};
		}
	}

	async getCurrentUser(userId: string) {
		try {
			const user = await prisma.user.findUnique({
				where: { id: userId },
				select: {
					id: true,
					phoneNumber: true,
					name: true,
					profilePhotoUrl: true,
					language: true,
					deletedAt: true,
					createdAt: true,
					updatedAt: true,
				},
			});

			if (!user) {
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			return {
				success: true,
				user: {
					id: user.id,
					phoneNumber: user.phoneNumber,
					name: user.name,
					profilePhotoUrl: user.profilePhotoUrl,
					language: user.language,
					hasCompletedProfile: !!user.name?.trim(),
					isDeleted: !!user.deletedAt,
					createdAt: user.createdAt.toISOString(),
					updatedAt: user.updatedAt.toISOString(),
				},
			};
		} catch (error: any) {
			logger.error('Error in getCurrentUser service', {
				error: error.message,
				userId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET_USER_INFO,
			};
		}
	}

	async updateProfile(
		userId: string,
		updateData: UpdateProfileRequestBody,
	): Promise<UpdateProfileResponse> {
		try {
			const { name, profilePhotoUrl, language } = updateData;

			// Validate inputs if provided
			const updateFields: any = {};

			if (name !== undefined) {
				const trimmedName = name.trim();
				if (trimmedName.length < 2) {
					return {
						success: false,
						error: USER_ERRORS.NAME_TOO_SHORT,
					};
				}
				if (trimmedName.length > 50) {
					return {
						success: false,
						error: USER_ERRORS.NAME_TOO_LONG,
					};
				}
				if (!/^[a-zA-Z\s\u00C0-\u017F\u1E00-\u1EFF]+$/.test(trimmedName)) {
					return {
						success: false,
						error: USER_ERRORS.NAME_INVALID_CHARACTERS,
					};
				}
				updateFields.name = trimmedName;
			}

			if (profilePhotoUrl !== undefined) {
				// Allow null or empty string to clear the photo
				if (profilePhotoUrl?.trim()) {
					const trimmedUrl = profilePhotoUrl.trim();
					try {
						new URL(trimmedUrl);
						updateFields.profilePhotoUrl = trimmedUrl;
					} catch {
						return {
							success: false,
							error: VALIDATION_ERRORS.INVALID_PROFILE_PHOTO_URL,
						};
					}
				} else {
					updateFields.profilePhotoUrl = null;
				}
			}

			if (language !== undefined) {
				if (language?.trim()) {
					const validation = validateLanguageCode(language.trim());
					if (!validation.isValid) {
						return {
							success: false,
							error: validation.error!,
						};
					}
					updateFields.language = language.trim();
				} else {
					updateFields.language = null;
				}
			}

			// Check if user exists
			const existingUser = await prisma.user.findUnique({
				where: { id: userId },
			});

			if (!existingUser) {
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			// Update user
			const updatedUser = await prisma.user.update({
				where: { id: userId },
				data: updateFields,
			});

			logger.info('User profile updated', {
				userId,
				updatedFields: Object.keys(updateFields),
			});

			return {
				success: true,
				user: {
					id: updatedUser.id,
					phoneNumber: updatedUser.phoneNumber,
					name: updatedUser.name,
					profilePhotoUrl: updatedUser.profilePhotoUrl,
					language: updatedUser.language,
					hasCompletedProfile: !!updatedUser.name?.trim(),
					createdAt: updatedUser.createdAt.toISOString(),
					updatedAt: updatedUser.updatedAt.toISOString(),
				},
			};
		} catch (error: any) {
			logger.error('Error in updateProfile service', {
				error: error.message,
				userId,
				updateData,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_UPDATE_PROFILE,
			};
		}
	}

	async deleteAccount(userId: string): Promise<SimpleResponse> {
		try {
			// Check if user exists and is not already deleted
			const existingUser = await prisma.user.findUnique({
				where: { id: userId },
				select: { id: true, deletedAt: true, name: true },
			});

			if (!existingUser) {
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			if (existingUser.deletedAt) {
				logger.debug('Delete account attempted on already deleted account', {
					userId,
				});
				return {
					success: false,
					error: AUTH_ERRORS.ACCOUNT_ALREADY_DELETED,
				};
			}

			// Soft delete the user by setting deletedAt timestamp
			await prisma.user.update({
				where: { id: userId },
				data: { deletedAt: new Date() },
			});

			logger.info('User account soft deleted', {
				userId,
				userName: existingUser.name,
			});

			return {
				success: true,
				message: SUCCESS_MESSAGES.ACCOUNT_DELETED,
			};
		} catch (error: any) {
			logger.error('Error in deleteAccount service', {
				error: error.message,
				userId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_DELETE,
			};
		}
	}
}

export const authService = new AuthService();
