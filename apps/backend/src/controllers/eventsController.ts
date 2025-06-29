import { Response, NextFunction } from 'express';
import { eventsService } from '@services/eventsService';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import type { CreateEventRequestBody } from '@flow/shared';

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

			const result = await eventsService.getEventWithWeather(eventId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(404).json(result);
			}
		} catch (error) {
			next(error);
		}
	}
}