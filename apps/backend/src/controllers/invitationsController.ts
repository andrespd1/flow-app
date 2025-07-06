import { Response, NextFunction } from 'express';
import { invitationsService } from '@services/invitationsService';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import { InvitationStatus } from '@flow/shared/enums';
import { validateAndParsePagination } from '@utilities';

export class InvitationsController {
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
					error: 'Authentication failed',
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
					error: 'Invalid status parameter',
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
					error: 'Invitation ID is required',
				});
				return;
			}

			if (!userId) {
				res.status(401).json({
					success: false,
					error: 'Authentication failed',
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
					error: 'Response must be either "accept" or "decline"',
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
}
