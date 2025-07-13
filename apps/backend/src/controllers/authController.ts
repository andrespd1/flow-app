import { Request, Response, NextFunction } from 'express';
import { authService } from '@services/authService';
import logger from '@config/logger';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import {
	SendOTPRequestBody,
	VerifyOTPRequestBody,
	CompleteProfileRequestBody,
	UpdateProfileRequestBody,
} from '@flow/shared/requests';
import { OTPChannel } from '@flow/shared/enums';
import { AUTH_ERRORS, VALIDATION_ERRORS } from '@constants/messages';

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

	static async completeProfile(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { name, language, timezone } = req.body as CompleteProfileRequestBody;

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

			if (!language) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.LANGUAGE_REQUIRED,
				});
				return;
			}

			const result = await authService.completeProfile(
				req.user.userId,
				name,
				language,
				timezone,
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

	static async getCurrentUser(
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

			const result = await authService.getCurrentUser(req.user.userId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(404).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async updateProfile(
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

			const updateData = req.body as UpdateProfileRequestBody;

			// Validate that at least one field is provided
			if (
				!updateData.name &&
				!updateData.profilePhotoUrl &&
				!updateData.language
			) {
				res.status(400).json({
					success: false,
					error:
						'At least one field (name, profilePhotoUrl, or language) must be provided',
				});
				return;
			}

			const result = await authService.updateProfile(
				req.user.userId,
				updateData,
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

	static async deleteAccount(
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

			const result = await authService.deleteAccount(req.user.userId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}
}
