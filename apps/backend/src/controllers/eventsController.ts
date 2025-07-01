import { Response, NextFunction } from 'express';
import { eventsService } from '@services/eventsService';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import type { CreateEventRequestBody, InvitationStatus, SendInvitationsRequest } from '@flow/shared';

export class EventsController {
	static async createEvent(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const eventData = req.body as CreateEventRequestBody;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: 'User not authenticated',
				});
				return;
			}

			const result = await eventsService.createEvent(req.user.userId, eventData);

			if (result.success) {
				res.status(201).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async getEvent(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { eventId } = req.params;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: 'User not authenticated',
				});
				return;
			}

			if (!eventId) {
				res.status(400).json({
					success: false,
					error: 'Event ID is required',
				});
				return;
			}

			const result = await eventsService.getEventDetails(eventId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(404).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async getUserEvents(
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

			const page = parseInt(req.query.page as string) || 1;
			const pageSize = parseInt(req.query.pageSize as string) || 10;

			// Validate pagination parameters
			if (page < 1) {
				res.status(400).json({
					success: false,
					error: 'Page must be greater than 0',
				});
				return;
			}

			if (pageSize < 1 || pageSize > 100) {
				res.status(400).json({
					success: false,
					error: 'Page size must be between 1 and 100',
				});
				return;
			}

			const result = await eventsService.getUserEvents(req.user.userId, page, pageSize);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(500).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async getUserInvitations(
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

			const page = parseInt(req.query.page as string) || 1;
			const pageSize = parseInt(req.query.pageSize as string) || 10;
			const status = req.query.status as InvitationStatus | undefined;

			// Validate pagination parameters
			if (page < 1) {
				res.status(400).json({
					success: false,
					error: 'Page must be greater than 0',
				});
				return;
			}

			if (pageSize < 1 || pageSize > 100) {
				res.status(400).json({
					success: false,
					error: 'Page size must be between 1 and 100',
				});
				return;
			}

			// Validate status if provided
			if (status && !['PENDING', 'ACCEPTED', 'DECLINED'].includes(status)) {
				res.status(400).json({
					success: false,
					error: 'Invalid invitation status. Must be PENDING, ACCEPTED, or DECLINED',
				});
				return;
			}

			const result = await eventsService.getUserInvitations(req.user.userId, page, pageSize, status);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(500).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async sendInvitations(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { eventId } = req.params;
			const invitationData = req.body as SendInvitationsRequest;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: 'User not authenticated',
				});
				return;
			}

			if (!eventId) {
				res.status(400).json({
					success: false,
					error: 'Event ID is required',
				});
				return;
			}

			// Validate request body
			if (!invitationData.userIds && !invitationData.phoneNumbers) {
				res.status(400).json({
					success: false,
					error: 'At least one of userIds or phoneNumbers is required',
				});
				return;
			}

			if (invitationData.userIds && !Array.isArray(invitationData.userIds)) {
				res.status(400).json({
					success: false,
					error: 'userIds must be an array',
				});
				return;
			}

			if (invitationData.phoneNumbers && !Array.isArray(invitationData.phoneNumbers)) {
				res.status(400).json({
					success: false,
					error: 'phoneNumbers must be an array',
				});
				return;
			}

			const result = await eventsService.sendInvitations(
				eventId,
				req.user.userId,
				req.user.phoneNumber,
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
}