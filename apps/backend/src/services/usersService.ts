import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { validateLanguageCode, getUtcNow } from '@utilities';
import type { UpdateProfileRequestBody } from '@flow/shared/requests';
import type {
	GetCurrentUserResponse,
	SimpleResponse,
	UpdateProfileResponse,
	SearchUsersResponse,
} from '@flow/shared/responses';
import { USER_ERRORS, SUCCESS_MESSAGES, OPERATION_ERRORS } from '@constants/messages';
import { uploadProfilePhoto } from '@config/gcp-storage';

export class UsersService {
	async getCurrentUser(userId: string): Promise<GetCurrentUserResponse> {
		try {
			const user = await prisma.user.findUnique({
				where: { id: userId },
				select: {
					id: true,
					username: true,
					phoneNumber: true,
					name: true,
					profilePhotoUrl: true,
					language: true,
					timezone: true,
					deletedAtUtc: true,
					isProfileComplete: true,
					hasAcceptedTerms: true,
				},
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

			logger.info('User profile retrieved successfully', {
				userId: user.id,
				hasName: !!user.name,
			});

			return {
				success: true,
				user: {
					id: user.id,
					username: user.username,
					phoneNumber: user.phoneNumber,
					name: user.name || '',
					profilePhotoUrl: user.profilePhotoUrl,
					language: user.language,
					timezone: user.timezone,
					deletedAtUtc: user.deletedAtUtc,
					isProfileComplete: user.isProfileComplete,
					hasAcceptedTerms: user.hasAcceptedTerms,
				},
			};
		} catch (error: any) {
			logger.error('Error retrieving current user', {
				error: error.message,
				userId,
			});
			return {
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			};
		}
	}

	async updateProfile(
		userId: string,
		updateData: UpdateProfileRequestBody,
		profilePhoto?: Express.Multer.File,
	): Promise<UpdateProfileResponse> {
		try {
			const { name, language, timezone } = updateData;

			// Validate inputs if provided
			const updateFields: any = {};

			if (name) {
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
				updateFields.name = trimmedName;
			}

			if (language) {
				if (!validateLanguageCode(language)) {
					return {
						success: false,
						error: USER_ERRORS.INVALID_LANGUAGE_CODE,
					};
				}
				updateFields.language = language;
			}

			if (timezone) {
				// Basic timezone validation - check if it's a valid IANA timezone
				try {
					Intl.DateTimeFormat(undefined, { timeZone: timezone });
					updateFields.timezone = timezone;
				} catch (error) {
					return {
						success: false,
						error: USER_ERRORS.INVALID_TIMEZONE,
					};
				}
			}

			// Handle optional profile photo upload
			if (profilePhoto) {
				try {
					const uploadResult = await uploadProfilePhoto(
						profilePhoto.buffer,
						userId,
						profilePhoto.originalname,
					);
					updateFields.profilePhotoUrl = uploadResult.profileUrl;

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

			// Check if user exists and is not deleted
			const existingUser = await prisma.user.findUnique({
				where: { id: userId },
				select: { id: true, deletedAtUtc: true },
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

			// Update user profile
			const updatedUser = await prisma.user.update({
				where: { id: userId },
				data: updateFields,
				select: {
					id: true,
					phoneNumber: true,
					name: true,
					profilePhotoUrl: true,
					language: true,
					timezone: true,
					createdAtUtc: true,
					updatedAtUtc: true,
				},
			});

			logger.info('User profile updated successfully', {
				userId: updatedUser.id,
				updatedFields: Object.keys(updateFields),
			});

			return {
				success: true,
				user: {
					id: updatedUser.id,
					phoneNumber: updatedUser.phoneNumber,
					name: updatedUser.name || '',
					profilePhotoUrl: updatedUser.profilePhotoUrl,
					language: updatedUser.language,
					timezone: updatedUser.timezone,
				},
			};
		} catch (error: any) {
			logger.error('Error updating user profile', {
				error: error.message,
				userId,
			});
			return {
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			};
		}
	}

	async searchUsers(
		query: string,
		limit: number = 3,
		excludeUserIds?: string[],
	): Promise<SearchUsersResponse> {
		try {
			if (!query.trim()) {
				return {
					success: true,
					users: [],
				};
			}

			const users = await prisma.user.findMany({
				where: {
					username: {
						contains: query.trim().toLowerCase(),
						mode: 'insensitive',
					},
					deletedAtUtc: null,
					...(excludeUserIds &&
						excludeUserIds.length > 0 && {
							id: {
								notIn: excludeUserIds,
							},
						}),
				},
				select: {
					id: true,
					name: true,
					username: true,
					profilePhotoUrl: true,
				},
				take: limit,
				orderBy: {
					username: 'asc',
				},
			});

			logger.info('User search completed', {
				query: query.trim(),
				resultsCount: users.length,
				excludedCount: excludeUserIds?.length || 0,
			});

			return {
				success: true,
				users,
			};
		} catch (error: any) {
			logger.error('Error searching users', {
				error: error.message,
				query,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			};
		}
	}

	async deleteAccount(userId: string): Promise<SimpleResponse> {
		try {
			// Check if user exists and is not already deleted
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
				logger.debug('Delete account attempted on already deleted account', {
					userId,
				});
				return {
					success: false,
					error: USER_ERRORS.ACCOUNT_ALREADY_DELETED,
				};
			}

			// Soft delete the user using Luxon UTC
			await prisma.user.update({
				where: { id: userId },
				data: {
					deletedAtUtc: getUtcNow(),
					phoneNumber: `deleted-${userId}`,
					username: `deleted-${userId}`,
				},
			});

			logger.info('User account deleted successfully', {
				userId,
				userName: existingUser.name,
			});

			return {
				success: true,
				message: SUCCESS_MESSAGES.ACCOUNT_DELETED,
			};
		} catch (error: any) {
			logger.error('Error deleting user account', {
				error: error.message,
				userId,
			});
			return {
				success: false,
				error: OPERATION_ERRORS.INTERNAL_SERVER_ERROR,
			};
		}
	}
}

export const usersService = new UsersService();
