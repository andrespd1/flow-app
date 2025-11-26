import { Response, NextFunction } from 'express';
import { usersService } from '@services/usersService';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import { UpdateProfileRequestBody } from '@flow/shared/requests';
import { AUTH_ERRORS, VALIDATION_ERRORS } from '@constants/messages';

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
			const profilePhoto = req.file;

			// Validate that at least one field is provided
			if (
				!updateData.name &&
				!updateData.language &&
				!updateData.timezone &&
				!profilePhoto
			) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.AT_LEAST_ONE_FIELD_REQUIRED,
				});
				return;
			}

			const result = await usersService.updateProfile(
				req.user.userId,
				updateData,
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

	static async searchUsers(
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

			const { q, limit, excludeUserIds } = req.query;

			if (!q || typeof q !== 'string') {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.REQUIRED_FIELD_MISSING,
				});
				return;
			}

			// Validate and parse limit parameter
			let parsedLimit: number | undefined;
			if (limit !== undefined) {
				if (typeof limit !== 'string') {
					res.status(400).json({
						success: false,
						error: VALIDATION_ERRORS.INVALID_LIMIT,
					});
					return;
				}

				parsedLimit = Number.parseInt(limit, 10);
				if (Number.isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
					res.status(400).json({
						success: false,
						error: 'Limit must be a number between 1 and 50',
					});
					return;
				}
			}

			// Parse excludeUserIds (comma-separated string) and always include current user
			const excludeList: string[] = [req.user.userId];
			if (excludeUserIds && typeof excludeUserIds === 'string') {
				const additionalExcludes = excludeUserIds.split(',').map((id) => id.trim()).filter(Boolean);
				excludeList.push(...additionalExcludes);
			}

			const result = await usersService.searchUsers(q, parsedLimit, excludeList);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(500).json(result);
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
