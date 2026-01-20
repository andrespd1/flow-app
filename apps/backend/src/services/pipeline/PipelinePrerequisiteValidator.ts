import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { Event, LocationPlace } from '@prisma/client';

export interface PrerequisiteValidation {
	valid: boolean;
	error?: string;
	event?: Event & { locationPlace: LocationPlace | null };
}

export class PipelinePrerequisiteValidator {
	async validate(eventId: string): Promise<PrerequisiteValidation> {
		const event = await prisma.event.findUnique({
			where: { id: eventId },
			include: {
				locationPlace: true,
			},
		});

		if (!event) {
			logger.error('Event not found for pipeline', { eventId });
			return {
				valid: false,
				error: 'Event not found',
			};
		}

		if (!event.locationPlace) {
			logger.error('Event missing location for pipeline', { eventId });
			return {
				valid: false,
				error: 'Event missing location',
			};
		}

		if (!event.timezone) {
			logger.error('Event missing timezone for pipeline', { eventId });
			return {
				valid: false,
				error: 'Event missing timezone',
			};
		}

		if (!event.startDateUtc || !event.endDateUtc) {
			logger.error('Event missing dates for pipeline', { eventId });
			return {
				valid: false,
				error: 'Event missing start or end date',
			};
		}

		logger.info('Event prerequisites validated', { eventId });

		return {
			valid: true,
			event,
		};
	}
}

export const pipelinePrerequisiteValidator = new PipelinePrerequisiteValidator();
