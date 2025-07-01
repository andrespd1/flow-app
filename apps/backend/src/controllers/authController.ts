import { Request, Response, NextFunction } from 'express';
import { authService } from '@services/authService';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import type {
	SendOTPRequestBody,
	VerifyOTPRequestBody,
	CompleteProfileRequestBody,
	UpdateProfileRequestBody,
} from '@flow/shared';

export class AuthController {
	static async sendOTP(
		req: Request<{}, {}, SendOTPRequestBody>,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { phoneNumber, channel = 'sms' } = req.body;

			if (!phoneNumber) {
				res.status(400).json({
					success: false,
					error: 'Phone number is required',
				});
				return;
			}

			if (!['sms', 'call', 'whatsapp'].includes(channel)) {
				res.status(400).json({
					success: false,
					error: 'Invalid channel. Must be sms, call, or whatsapp',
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

			if (!phoneNumber || !code) {
				res.status(400).json({
					success: false,
					error: 'Phone number and code are required',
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
			const { name, language } = req.body as CompleteProfileRequestBody;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: 'User not authenticated',
				});
				return;
			}

			if (!name) {
				res.status(400).json({
					success: false,
					error: 'Name is required',
				});
				return;
			}

			if (!language) {
				res.status(400).json({
					success: false,
					error: 'Language is required',
				});
				return;
			}

			const result = await authService.completeProfile(req.user.userId, name, language);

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
					error: 'User not authenticated',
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
					error: 'User not authenticated',
				});
				return;
			}

			const updateData = req.body as UpdateProfileRequestBody;

			// Validate that at least one field is provided
			if (!updateData.name && !updateData.profilePhotoUrl && !updateData.language) {
				res.status(400).json({
					success: false,
					error: 'At least one field (name, profilePhotoUrl, or language) must be provided',
				});
				return;
			}

			const result = await authService.updateProfile(req.user.userId, updateData);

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
					error: 'User not authenticated',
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
