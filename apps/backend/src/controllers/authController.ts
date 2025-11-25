import { Request, Response, NextFunction } from 'express';
import { authService } from '@services/authService';
import logger from '@config/logger';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import {
	SendOTPRequestBody,
	VerifyOTPRequestBody,
	CompleteProfileRequestBody,
	AcceptTermsRequestBody,
	UpdatePhoneRequestBody,
} from '@flow/shared/requests';
import { OTPChannel } from '@flow/shared/enums';
import { AUTH_ERRORS, VALIDATION_ERRORS, OPERATION_ERRORS } from '@constants/messages';

export class AuthController {
	static async sendOTP(
		req: Request<{}, {}, SendOTPRequestBody>,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { phoneNumber, channel = OTPChannel.SMS } = req.body;
			logger.debug('Send OTP request received', {
				phoneNumber: phoneNumber?.replace(/\d(?=\d{4})/g, '*'),
				channel,
			});

			if (!phoneNumber) {
				logger.debug('Send OTP failed: missing phone number');
				res.status(400).json({
					success: false,
					error: AUTH_ERRORS.PHONE_NUMBER_REQUIRED,
				});
				return;
			}

			if (!['sms', 'call', 'whatsapp'].includes(channel)) {
				logger.debug('Send OTP failed: invalid channel', { channel });
				res.status(400).json({
					success: false,
					error: AUTH_ERRORS.INVALID_CHANNEL,
				});
				return;
			}

			const result = await authService.sendOTP(phoneNumber, channel);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async verifyOTP(
		req: Request<{}, {}, VerifyOTPRequestBody>,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { phoneNumber, code } = req.body;
			logger.debug('Verify OTP request received', {
				phoneNumber: phoneNumber?.replace(/\d(?=\d{4})/g, '*'),
				hasCode: !!code,
			});

			if (!phoneNumber || !code) {
				logger.debug('Verify OTP failed: missing required fields', {
					hasPhoneNumber: !!phoneNumber,
					hasCode: !!code,
				});
				res.status(400).json({
					success: false,
					error: AUTH_ERRORS.PHONE_AND_CODE_REQUIRED,
				});
				return;
			}

			const result = await authService.verifyOTP(phoneNumber, code);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async checkUsernameAvailability(
		req: Request<{ username: string }>,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { username } = req.params;

			if (!username) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.USERNAME_REQUIRED,
				});
				return;
			}

			const result = await authService.checkUsernameAvailability(username);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async completeProfile(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { name, username, language, timezone } = req.body as CompleteProfileRequestBody;
			const profilePhoto = req.file;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			if (!name) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.NAME_REQUIRED,
				});
				return;
			}

			if (!username) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.USERNAME_REQUIRED,
				});
				return;
			}

			if (!language) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.LANGUAGE_REQUIRED,
				});
				return;
			}

			if (!timezone) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.TIMEZONE_REQUIRED,
				});
				return;
			}



			const result = await authService.completeProfile(
				req.user.userId,
				name,
				username,
				language,
				timezone,
				profilePhoto,
			);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async acceptTerms(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			const { termsVersion } = req.body as AcceptTermsRequestBody;

			if (!termsVersion) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.TERMS_VERSION_REQUIRED,
				});
				return;
			}

			const result = await authService.acceptTerms(
				req.user.userId,
				termsVersion,
			);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async updatePhone(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			const { newPhoneNumber, code } = req.body as UpdatePhoneRequestBody;

			logger.debug('Update phone request received', {
				userId: req.user.userId,
				newPhoneNumber: newPhoneNumber?.replace(/\d(?=\d{4})/g, '*'),
				hasCode: !!code,
			});

			if (!newPhoneNumber || !code) {
				logger.debug('Update phone failed: missing required fields', {
					hasNewPhoneNumber: !!newPhoneNumber,
					hasCode: !!code,
				});
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.PHONE_AND_CODE_REQUIRED,
				});
				return;
			}

			const result = await authService.updatePhone(
				req.user.userId,
				newPhoneNumber,
				code,
			);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async logout(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			// Extract token from Authorization header
			const authHeader = req.headers['authorization'];
			const token = authHeader?.split(' ')[1];

			if (!token) {
				res.status(400).json({
					success: false,
					error: AUTH_ERRORS.TOKEN_REQUIRED,
				});
				return;
			}

			logger.debug('Logout request received', {
				userId: req.user.userId,
			});

			const result = await authService.logout(req.user.userId, token);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error: any) {
			logger.error('Error in logout controller', {
				error: error.message,
				userId: req.user?.userId,
			});
			
			res.status(500).json({
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			});
		}
	}

}
