import jwt from 'jsonwebtoken';
import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { sendOTP, validateOTP } from '@config/twilio-verifier';
import { validatePhoneNumber, validateLanguageCode, getUtcNow, generateDefaultUsername } from '@utilities';
import type {
	SimpleResponse,
	VerifyOTPResponse,
	CompleteProfileResponse,
	CheckUsernameAvailabilityResponse,
	UpdatePhoneResponse,
	LogoutResponse,
} from '@flow/shared/responses';
import type { OTPChannel } from '@flow/shared/enums';
import {
	AUTH_ERRORS,
	USER_ERRORS,
	VALIDATION_ERRORS,
	SUCCESS_MESSAGES,
	OPERATION_ERRORS,
} from '@constants/messages';
import { uploadProfilePhoto } from '@config/gcp-storage';

const JWT_SECRET = process.env.JWT_SECRET ?? '';
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN ?? '90d') as any;

if (!JWT_SECRET) {
	throw new Error('JWT_SECRET environment variable is required');
}

// App Review Demo Account Configuration
const APP_REVIEW_MODE = process.env.APP_REVIEW_MODE === 'true';
const APP_REVIEW_PHONE = process.env.APP_REVIEW_PHONE ?? '';
const APP_REVIEW_OTP = process.env.APP_REVIEW_OTP ?? '';

if (APP_REVIEW_MODE && (!APP_REVIEW_PHONE || !APP_REVIEW_OTP)) {
	throw new Error('APP_REVIEW_PHONE and APP_REVIEW_OTP are required when APP_REVIEW_MODE is enabled');
}

export class AuthService {
	async sendOTP(phoneNumber: string, channel: OTPChannel): Promise<SimpleResponse> {
		try {
			// Validate phone number format
			const validation = validatePhoneNumber(phoneNumber);
			if (!validation.isValid) {
				return {
					success: false,
					error: validation.error!,
				};
			}

			// Handle demo account for app review
			if (APP_REVIEW_MODE && phoneNumber === APP_REVIEW_PHONE) {
				logger.info('Demo account OTP request - skipping Twilio', {
					phoneNumber: phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
					channel,
				});

				await prisma.verificationCode.create({
					data: {
						phoneNumber,
						status: 'sent',
						twilioSid: 'demo-account',
					},
				});

				return {
					success: true,
					message: SUCCESS_MESSAGES.OTP_SENT,
				};
			}

			logger.info('Sending OTP request', {
				phoneNumber: phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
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
					phoneNumber: phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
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
				phoneNumber: phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_SEND,
			};
		}
	}

	async verifyOTP(phoneNumber: string, code: string): Promise<VerifyOTPResponse> {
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
				phoneNumber: phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
			});

			// Handle demo account for app review
			if (APP_REVIEW_MODE && phoneNumber === APP_REVIEW_PHONE) {
				if (code !== APP_REVIEW_OTP) {
					logger.warn('Demo account invalid OTP attempt', {
						phoneNumber: phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
					});
					return {
						success: false,
						error: AUTH_ERRORS.INVALID_VERIFICATION_CODE,
					};
				}

				logger.info('Demo account OTP verified - skipping Twilio', {
					phoneNumber: phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
				});

				await prisma.verificationCode.updateMany({
					where: {
						phoneNumber,
						status: 'sent',
					},
					data: {
						status: 'verified',
						verifiedAtUtc: getUtcNow(),
					},
				});
			} else {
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
						verifiedAtUtc: getUtcNow(),
					},
				});
			}

			let user = await prisma.user.findUnique({
				where: { phoneNumber, deletedAtUtc: null },
			});

			if (!user) {
				user = await prisma.user.create({
					data: {
						phoneNumber,
						username: generateDefaultUsername(),
						name: '',
					},
				});
				logger.info('New user created', {
					userId: user.id,
					phoneNumber: phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
					isDemoAccount: APP_REVIEW_MODE && phoneNumber === APP_REVIEW_PHONE,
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
					username: user.username,
					name: user.name,
					language: user.language,
					timezone: user.timezone,
					profilePhotoUrl: user.profilePhotoUrl,
					isProfileComplete: user.isProfileComplete,
					hasAcceptedTerms: user.hasAcceptedTerms,
					deletedAtUtc: user.deletedAtUtc?.toDateString() ?? null,
				},
				isProfileComplete: user.isProfileComplete,
				hasAcceptedTerms: user.hasAcceptedTerms,
			};
		} catch (error: any) {
			logger.error('Error in verifyOTP service', {
				error: error.message,
				phoneNumber: phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET,
			};
		}
	}

	async checkUsernameAvailability(username: string): Promise<CheckUsernameAvailabilityResponse> {
		try {
			// Validate username format
			const validation = this.validateUsernameFormat(username);
			if (!validation.isValid) {
				return { success: false, error: validation.error };
			}

			const trimmedUsername = validation.username;

			// Check availability (case-insensitive)
			const existingUser = await prisma.user.findFirst({
				where: {
					username: {
						equals: trimmedUsername,
						mode: 'insensitive',
					},
					deletedAtUtc: null,
				},
			});

			return {
				success: true,
				available: !existingUser,
			};
		} catch (error: any) {
			logger.error('Error checking username availability', { error: error.message });
			return {
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			};
		}
	}

	async completeProfile(
		userId: string,
		name: string,
		username: string,
		language: string,
		timezone: string,
		profilePhoto?: Express.Multer.File,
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

			if (trimmedName.length > 100) {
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

			// Username validation
			const usernameValidation = this.validateUsernameFormat(username);
			if (!usernameValidation.isValid) {
				return { success: false, error: usernameValidation.error };
			}

			const trimmedUsername = usernameValidation.username;

			// Case-insensitive uniqueness check
			const existingUsername = await prisma.user.findFirst({
				where: {
					username: {
						equals: trimmedUsername,
						mode: 'insensitive',
					},
					deletedAtUtc: null,
				},
			});

			if (existingUsername) {
				return { success: false, error: USER_ERRORS.USERNAME_TAKEN };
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

			if (user.isProfileComplete) {
				return {
					success: false,
					error: AUTH_ERRORS.PROFILE_ALREADY_COMPLETED,
				};
			}

			const updateData: any = {
				name: trimmedName,
				username: trimmedUsername,
				language: language.trim(),
				timezone: timezone.trim(),
				isProfileComplete: true,
			};

			// Handle optional profile photo upload
			if (profilePhoto) {
				try {
					const uploadResult = await uploadProfilePhoto(
						profilePhoto.buffer,
						userId,
						profilePhoto.originalname,
					);
					updateData.profilePhotoUrl = uploadResult.profileUrl;

					logger.info('Profile photo uploaded successfully', {
						userId,
						profileUrl: uploadResult.profileUrl,
					});
				} catch (uploadError: any) {
					logger.error('Failed to upload profile photo', {
						userId,
						error: uploadError.message,
					});
					return {
						success: false,
						error: 'Failed to upload profile photo: ' + uploadError.message,
					};
				}
			}

			const updatedUser = await prisma.user.update({
				where: { id: userId },
				data: updateData,
			});

			logger.info('User profile completed', {
				userId: user.id,
				phoneNumber: user.phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
			});

			return {
				success: true,
				user: {
					id: updatedUser.id,
					phoneNumber: updatedUser.phoneNumber,
					username: updatedUser.username,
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

	async acceptTerms(userId: string, termsVersion: string): Promise<SimpleResponse> {
		try {
			// Validate terms version
			if (!termsVersion?.trim()) {
				return {
					success: false,
					error: VALIDATION_ERRORS.TERMS_VERSION_REQUIRED,
				};
			}

			// Check if user exists and is not deleted
			const existingUser = await prisma.user.findUnique({
				where: { id: userId },
				select: { id: true, deletedAtUtc: true, name: true },
			});

			if (!existingUser) {
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			if (existingUser.deletedAtUtc) {
				return {
					success: false,
					error: USER_ERRORS.ACCOUNT_DELETED,
				};
			}

			// Update user with terms acceptance - timestamp generated server-side using Luxon UTC
			await prisma.user.update({
				where: { id: userId },
				data: {
					termsVersion: termsVersion.trim(),
					termsAcceptedAtUtc: getUtcNow(),
					hasAcceptedTerms: true,
				},
			});

			logger.info('Terms accepted by user', {
				userId,
				termsVersion: termsVersion.trim(),
				userName: existingUser.name,
			});

			return {
				success: true,
				message: SUCCESS_MESSAGES.TERMS_ACCEPTED,
			};
		} catch (error: any) {
			logger.error('Error accepting terms', {
				error: error.message,
				userId,
				termsVersion,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			};
		}
	}

	async updatePhone(userId: string, newPhoneNumber: string, code: string): Promise<UpdatePhoneResponse> {
		try {
			// Validate new phone number format
			const validation = validatePhoneNumber(newPhoneNumber);
			if (!validation.isValid) {
				return {
					success: false,
					error: validation.error!,
				};
			}

			// Check if user exists and is not deleted
			const existingUser = await prisma.user.findUnique({
				where: { id: userId },
				select: {
					id: true,
					phoneNumber: true,
					name: true,
					profilePhotoUrl: true,
					deletedAtUtc: true,
				},
			});

			if (!existingUser) {
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			if (existingUser.deletedAtUtc) {
				return {
					success: false,
					error: USER_ERRORS.ACCOUNT_DELETED,
				};
			}

			// Check if new phone number is already in use by another user
			const phoneExists = await prisma.user.findUnique({
				where: { phoneNumber: newPhoneNumber },
				select: { id: true },
			});

			if (phoneExists?.id !== userId) {
				return {
					success: false,
					error: USER_ERRORS.PHONE_ALREADY_EXISTS,
				};
			}

			logger.info('Verifying OTP for phone update', {
				userId,
				oldPhoneNumber: existingUser.phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
				newPhoneNumber: newPhoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
			});

			// Verify OTP for the new phone number
			const otpResult = await validateOTP({
				to: newPhoneNumber,
				code,
			});

			if (!otpResult.success) {
				return {
					success: false,
					error: otpResult.error ?? AUTH_ERRORS.INVALID_VERIFICATION_CODE,
				};
			}

			// Update verification code status
			await prisma.verificationCode.updateMany({
				where: {
					phoneNumber: newPhoneNumber,
					status: 'sent',
				},
				data: {
					status: 'verified',
					verifiedAtUtc: getUtcNow(),
				},
			});

			// Update user's phone number
			const updatedUser = await prisma.user.update({
				where: { id: userId },
				data: { phoneNumber: newPhoneNumber },
			});

			// Generate new JWT with updated phone number
			const token = jwt.sign(
				{
					userId: updatedUser.id,
					phoneNumber: updatedUser.phoneNumber,
				},
				JWT_SECRET,
				{
					expiresIn: JWT_EXPIRES_IN,
				},
			);

			logger.info('Phone number updated successfully', {
				userId,
				oldPhoneNumber: existingUser.phoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
				newPhoneNumber: newPhoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
			});

			return {
				success: true,
				token,
				user: {
					id: updatedUser.id,
					phoneNumber: updatedUser.phoneNumber,
					username: updatedUser.username,
					name: updatedUser.name,
					profilePhotoUrl: updatedUser.profilePhotoUrl,
				},
			};
		} catch (error: any) {
			logger.error('Error in updatePhone service', {
				error: error.message,
				userId,
				newPhoneNumber: newPhoneNumber.replaceAll(/\d(?=\d{4})/g, '*'),
			});

			return {
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			};
		}
	}

	async logout(userId: string, token: string): Promise<LogoutResponse> {
		try {
			// Validate inputs
			if (!userId || !token) {
				return {
					success: false,
					error: VALIDATION_ERRORS.REQUIRED_FIELD_MISSING,
				};
			}

			// Check if user exists and is not deleted
			const user = await prisma.user.findUnique({
				where: { id: userId },
				select: { id: true, deletedAtUtc: true },
			});

			if (!user) {
				return {
					success: false,
					error: USER_ERRORS.NOT_FOUND,
				};
			}

			if (user.deletedAtUtc) {
				return {
					success: false,
					error: USER_ERRORS.ACCOUNT_DELETED,
				};
			}

			// Decode token to get expiration
			const decoded = jwt.decode(token) as any;
			if (!decoded?.exp) {
				return {
					success: false,
					error: AUTH_ERRORS.TOKEN_INVALID,
				};
			}

			// Check if token is already blacklisted
			const existingBlacklist = await prisma.blacklistedToken.findUnique({
				where: { token },
			});

			if (existingBlacklist) {
				// Token already blacklisted, but return success (idempotent)
				logger.info('Token already blacklisted', {
					userId,
					tokenId: existingBlacklist.id,
				});
				return {
					success: true,
					message: 'Successfully logged out',
				};
			}

			// Add token to blacklist
			await prisma.blacklistedToken.create({
				data: {
					token,
					userId,
					expiresAtUtc: new Date(decoded.exp * 1000), // JWT exp is in seconds
					reason: 'logout',
				},
			});

			logger.info('Token blacklisted successfully', {
				userId,
				reason: 'logout',
			});

			return {
				success: true,
				message: 'Successfully logged out',
			};
		} catch (error: any) {
			logger.error('Error in logout service', {
				error: error.message,
				userId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			};
		}
	}

	/**
	 * Validates username format and returns normalized (trimmed, lowercase) username
	 * @param username - The username to validate
	 * @returns Validation result with normalized username or error message
	 */
	private validateUsernameFormat(
		username: string,
	): { isValid: true; username: string } | { isValid: false; error: string } {
		const trimmedUsername = username.trim().toLowerCase();

		if (!trimmedUsername) {
			return { isValid: false, error: USER_ERRORS.USERNAME_REQUIRED };
		}

		if (trimmedUsername.length < 3) {
			return { isValid: false, error: USER_ERRORS.USERNAME_TOO_SHORT };
		}

		if (trimmedUsername.length > 30) {
			return { isValid: false, error: USER_ERRORS.USERNAME_TOO_LONG };
		}

		if (!/^[a-zA-Z0-9_.]+$/.test(trimmedUsername)) {
			return { isValid: false, error: USER_ERRORS.USERNAME_INVALID_CHARACTERS };
		}

		if (/^[_.]/.test(trimmedUsername)) {
			return { isValid: false, error: USER_ERRORS.USERNAME_INVALID_FORMAT };
		}

		return { isValid: true, username: trimmedUsername };
	}
}

export const authService = new AuthService();
