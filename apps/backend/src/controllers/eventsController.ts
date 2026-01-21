import { Response, NextFunction } from 'express';
import { eventsService } from '@services/eventsService';
import { openaiService } from '@services/openaiService';
import type { AuthenticatedRequest } from '@middleware/authMiddleware';
import type {
	CreateEventRequestBody,
	UpdateEventRequestBody,
	GetUserCalendarRequestQuery,
	ClassifyEventRequestBody,
} from '@flow/shared/requests';
import { validateAndParsePagination, validateAndParseCursor } from '@utilities';
import { AUTH_ERRORS, VALIDATION_ERRORS, EVENT_ERRORS } from '@constants/messages';

export class EventsController {
	static async createEvent(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			const eventData = req.body as CreateEventRequestBody;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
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

	static async getEventDetails(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			const { eventId } = req.params;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			if (!eventId) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.EVENT_ID_REQUIRED,
				});
				return;
			}

			const result = await eventsService.getEventDetails(eventId, req.user.userId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(404).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async getBasicEventInfo(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			const { eventId } = req.params;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			if (!eventId) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.EVENT_ID_REQUIRED,
				});
				return;
			}

			const result = await eventsService.getBasicEventInfo(eventId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(404).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async getHostedEvents(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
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

	static async getUpcomingEvents(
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

			// Validate and parse cursor parameters
			const cursorResult = validateAndParseCursor(req.query);
			if (!cursorResult.isValid) {
				res.status(400).json({
					success: false,
					error: cursorResult.error,
				});
				return;
			}

			const { cursor, pageSize } = cursorResult;

			const result = await eventsService.getUpcomingEvents(req.user.userId, cursor, pageSize ?? 10);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(500).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async getPastEvents(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			// Validate and parse cursor parameters (max pageSize: 50)
			const cursorResult = validateAndParseCursor(req.query, 50);
			if (!cursorResult.isValid) {
				res.status(400).json({
					success: false,
					error: cursorResult.error,
				});
				return;
			}

			const { cursor, pageSize } = cursorResult;

			const result = await eventsService.getPastEvents(req.user.userId, cursor, pageSize ?? 10);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(500).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async getActiveEvents(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			const result = await eventsService.getActiveEvents(req.user.userId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(500).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async updateEvent(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			const { eventId } = req.params;
			const updateData = req.body as UpdateEventRequestBody;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			if (!eventId) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.EVENT_ID_REQUIRED,
				});
				return;
			}

			// Validate that at least one field is being updated
			const hasValidFields = Object.keys(updateData).some(
				(key) => updateData[key as keyof UpdateEventRequestBody] !== undefined,
			);

			if (!hasValidFields) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.AT_LEAST_ONE_FIELD_REQUIRED,
				});
				return;
			}

			const result = await eventsService.updateEvent(eventId, req.user.userId, updateData);

			if (result.success) {
				res.status(200).json(result);
			} else {
				let statusCode = 400;
				// Determine appropriate status code based on error
				if (result.error?.includes('not found')) {
					statusCode = 404;
				} else if (result.error?.includes('not authorized')) {
					statusCode = 403;
				}
				res.status(statusCode).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	/**
	 * Delete an event as creator (DRAFT/UPCOMING events directly, COMPLETED events after removing participation)
	 */
	static async deleteEvent(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			const { eventId } = req.params;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			if (!eventId) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.EVENT_ID_REQUIRED,
				});
				return;
			}

			const result = await eventsService.deleteEvent(eventId, req.user.userId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				let statusCode = 400;
				if (result.error?.includes('not found')) {
					statusCode = 404;
				} else if (result.error?.includes('not authorized')) {
					statusCode = 403;
				} else if (result.error?.includes('ongoing')) {
					statusCode = 409; // Conflict
				}
				res.status(statusCode).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	/**
	 * Remove participation from a completed event (works for both creators and participants)
	 */
	static async removeParticipationFromEvent(
		req: AuthenticatedRequest,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { eventId } = req.params;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			if (!eventId) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.EVENT_ID_REQUIRED,
				});
				return;
			}

			const result = await eventsService.removeParticipationFromEvent(eventId, req.user.userId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				let statusCode = 400;
				if (result.error?.includes('not found')) {
					statusCode = 404;
				} else if (result.error?.includes('already removed')) {
					statusCode = 409; // Conflict
				} else if (result.error?.includes('upcoming events')) {
					statusCode = 422; // Unprocessable Entity
				}
				res.status(statusCode).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	/**
	 * Get user's calendar view for a specific month
	 */
	static async getUserCalendar(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			const { month, year } = req.query as unknown as GetUserCalendarRequestQuery;

			// Validate query parameters
			if (!month || !year) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.MONTH_AND_YEAR_REQUIRED,
				});
				return;
			}

			const monthNumber = Number.parseInt(month.toString(), 10);
			const yearNumber = Number.parseInt(year.toString(), 10);

			if (Number.isNaN(monthNumber) || Number.isNaN(yearNumber)) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.INVALID_DATE_FORMAT,
				});
				return;
			}

			const result = await eventsService.getUserCalendar(req.user.userId, monthNumber, yearNumber);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	/**
	 * Classify event type using AI based on title, date, and optional description
	 */
	static async classifyEvent(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			const { title, startDateUtc, description } = req.body as ClassifyEventRequestBody;

			// Validate required fields
			if (!title) {
				res.status(400).json({
					success: false,
					error: EVENT_ERRORS.TITLE_REQUIRED,
				});
				return;
			}

			if (!startDateUtc) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.INVALID_START_DATE_FORMAT,
				});
				return;
			}

			// Parse start date
			const parsedStartDate = new Date(startDateUtc);
			if (Number.isNaN(parsedStartDate.getTime())) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.INVALID_START_DATE_FORMAT,
				});
				return;
			}

			// Call OpenAI service to classify the event
			const eventType = await openaiService.classifyEvent(title, parsedStartDate, description);

			res.status(200).json({
				success: true,
				eventType,
			});
		} catch (error) {
			next(error);
		}
	}

	static async getNextEventDate(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			const { userId } = req.params;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			const result = await eventsService.getNextEventDate(userId);

			if (result.success) {
				res.status(200).json(result);
			} else {
				res.status(400).json(result);
			}
		} catch (error) {
			next(error);
		}
	}

	static async getMonthlySummary(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
		try {
			const { userId, month, year } = req.query;

			if (!req.user) {
				res.status(401).json({
					success: false,
					error: AUTH_ERRORS.USER_NOT_AUTHENTICATED,
				});
				return;
			}

			// Validate required query params
			if (!userId || !month || !year) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.MONTH_AND_YEAR_REQUIRED,
				});
				return;
			}

			// Parse month and year
			const parsedMonth = parseInt(month as string, 10);
			const parsedYear = parseInt(year as string, 10);

			if (isNaN(parsedMonth) || isNaN(parsedYear)) {
				res.status(400).json({
					success: false,
					error: VALIDATION_ERRORS.INVALID_DATE_FORMAT,
				});
				return;
			}

			const result = await eventsService.getMonthlySummary(userId as string, parsedMonth, parsedYear);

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
