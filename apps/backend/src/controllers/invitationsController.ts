import { Response, NextFunction } from 'express';
import { invitationsService } from '@services/invitationsService';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import { InvitationStatus } from '@flow/shared/enums';
import { validateAndParsePagination } from '@utilities';
import { AUTH_ERRORS, VALIDATION_ERRORS } from '@constants/messages';
import { SendInvitationsRequest } from '@flow/shared/requests';

export class InvitationsController {
	static async sendInvitations(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const invitationData = req.body as SendInvitationsRequest;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			if (!invitationData.eventId) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.EVENT_ID_REQUIRED,
				});
				return;
			}

			// Validate request body
			if (!invitationData.userIds && !invitationData.phoneNumbers) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.AT_LEAST_ONE_INVITATION_REQUIRED,
				});
				return;
			}

			if (invitationData.userIds && !Array.isArray(invitationData.userIds)) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.ARRAY_REQUIRED,
				});
				return;
			}

			if (
				invitationData.phoneNumbers &&
				!Array.isArray(invitationData.phoneNumbers)
			) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.ARRAY_REQUIRED,
				});
				return;
			}

			const result = await invitationsService.sendInvitations(
				invitationData.eventId,
				req.user,
				invitationData,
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

	static async getInvitations(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const userId = req.user?.userId;

			if (!userId) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.AUTHENTICATION_FAILED,
				});
				return;
			}

			// Validate and parse pagination parameters
			const paginationResult = validateAndParsePagination(req.query);
			if (!paginationResult.isValid) {
				res.status(400).json({
					success: false,
					error: paginationResult.error,
				});
				return;
			}

			const { page, pageSize } = paginationResult.params!;
			const status = req.query.status as InvitationStatus | undefined;
			const includePast = req.query.include_past === 'true';

			// Validate status parameter if provided
			if (status && !Object.values(InvitationStatus).includes(status)) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.INVALID_STATUS_PARAMETER,
				});
				return;
			}

			const result = await invitationsService.getInvitations(
				userId,
				page,
				pageSize,
				status,
				includePast,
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

	static async respondToInvitation(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { invitationId, response } = req.params;
			const userId = req.user?.userId;

			if (!invitationId) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.INVITATION_ID_REQUIRED,
				});
				return;
			}

			if (!userId) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.AUTHENTICATION_FAILED,
				});
				return;
			}

			// Validate response parameter
			let invitationResponse:
				| InvitationStatus.ACCEPTED
				| InvitationStatus.DECLINED;

			if (response === 'accept') {
				invitationResponse = InvitationStatus.ACCEPTED;
			} else if (response === 'decline') {
				invitationResponse = InvitationStatus.DECLINED;
			} else {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.INVALID_RESPONSE_TYPE,
				});
				return;
			}

			const result = await invitationsService.respondToInvitation(
				invitationId,
				invitationResponse,
				userId,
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

	static async resendInvitation(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { invitationId } = req.params;
			const userId = req.user?.userId;

			if (!userId) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			if (!invitationId) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.INVITATION_ID_REQUIRED,
				});
				return;
			}

			const result = await invitationsService.resendInvitation(
				invitationId,
				userId,
			);

			if (result.success) {
				res.status(200).json(result);
			} else {
				let statusCode = 400;
				if (result.error?.includes('not found')) {
					statusCode = 404;
				} else if (result.error?.includes('not authorized') || result.error?.includes('Only the event creator')) {
					statusCode = 403;
				} else if (result.error?.includes('Maximum resend attempts') || result.error?.includes('Cannot resend invitation')) {
					statusCode = 429; // Too Many Requests
				}
				res.status(statusCode).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async revokeInvitation(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { invitationId } = req.params;
			const userId = req.user?.userId;

			if (!userId) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			if (!invitationId) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.INVITATION_ID_REQUIRED,
				});
				return;
			}

			const result = await invitationsService.revokeInvitation(
				invitationId,
				userId,
			);

			if (result.success) {
				res.status(200).json(result);
			} else {
				let statusCode = 400;
				if (result.error?.includes('not found')) {
					statusCode = 404;
				} else if (result.error?.includes('not authorized') || result.error?.includes('Only the event creator')) {
					statusCode = 403;
				} else if (result.error?.includes('already revoked') || result.error?.includes('accepted')) {
					statusCode = 409; // Conflict
				}
				res.status(statusCode).json(result);
			}
		} catch (error) {
			next(error);
		}
	}
}
