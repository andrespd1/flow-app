import { Response, NextFunction } from 'express';
import { usersService } from '@services/usersService';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import { UpdateProfileRequestBody } from '@flow/shared/requests';
import { AUTH_ERRORS } from '@constants/messages';

export class UsersController {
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

			const result = await usersService.getCurrentUser(req.user.userId);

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

			const result = await usersService.updateProfile(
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

			const result = await usersService.deleteAccount(req.user.userId);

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
