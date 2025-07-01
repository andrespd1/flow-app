import { Response, NextFunction } from 'express';
import { eventsService } from '@services/eventsService';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import type { CreateEventRequestBody, SendInvitationsRequest } from '@flow/shared';
import { validateAndParsePagination } from '@utilities';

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

	static async getHostedEvents(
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

			const result = await eventsService.getHostedEvents(req.user.userId, page, pageSize);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(500).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async getAttendingEvents(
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
			const status = req.query.status as any; // EventStatus

			const result = await eventsService.getAttendingEvents(
				req.user.userId,
				page,
				pageSize,
				status,
			);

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