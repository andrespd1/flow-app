import { openai } from '@config/openai';
import logger from '@config/logger';
import yaml from 'js-yaml';
import { objectCamelToSnakeCase } from '@utilities/caseConverter';
import { prisma } from '@config/db-client';
import type {
	GeneratePromptsRequest,
	GeneratePromptsResponse,
	Perspective,
} from '@flow/shared';

export class PhotoPromptsService {
	private static readonly PROMPT_ID =
		'pmpt_685f7de943cc81968b732795ca0a144c00e0e74c873fb764';

	async generatePhotoPrompts({
		eventId,
	}: GeneratePromptsRequest): Promise<GeneratePromptsResponse> {
		try {
			// Fetch event with all required data
			const event = await prisma.event.findUnique({
				where: { id: eventId },
				include: {
					creator: {
						select: {
							language: true,
						},
					},
					invitations: {
						where: {
							status: 'ACCEPTED',
						},
					},
				},
			});

			if (!event) {
				return {
					success: false,
					error: 'Event not found',
				};
			}

			// Calculate duration in hours
			const startDate = new Date(event.startDate);
			const endDate = event.endDate
				? new Date(event.endDate)
				: new Date(startDate.getTime() + 3 * 60 * 60 * 1000); // Default 3 hours if no end date
			const durationHours = Math.round(
				(endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60),
			);

			// Get participant count (accepted invitations)
			const participantCount = event.invitations.length;

			// Build variables object
			const variables = {
				title: event.title,
				eventType: event.eventType,
				location: event.locationName ?? 'Unknown location',
				startDate: event.startDate.toISOString(),
				endDate: endDate.toISOString(),
				duration: durationHours.toString(),
				description: event.description ?? '',
				language: event.creator.language ?? 'en-US',
				country: event.country ?? 'Unknown',
				participantCount: participantCount.toString(),
			};

			logger.info('Generating photo prompts with OpenAI', {
				promptId: PhotoPromptsService.PROMPT_ID,
				eventId,
				title: variables.title,
				eventType: variables.eventType,
				participantCount: variables.participantCount,
			});

			// Convert camelCase variables to snake_case for OpenAI prompt
			const snakeCaseVariables = objectCamelToSnakeCase(variables);

			const response = await openai.responses.create({
				prompt: {
					id: PhotoPromptsService.PROMPT_ID,
					variables: snakeCaseVariables,
				},
			});

			const responseContent = response?.output_text;

			if (!responseContent) {
				throw new Error('No response from OpenAI');
			}

			logger.info('Received response from OpenAI', {
				responseLength: responseContent.length,
			});

			// Parse YAML response
			const parsedData = yaml.load(responseContent) as {
				perspectives: Perspective[];
			};

			if (
				!parsedData?.perspectives ||
				!Array.isArray(parsedData.perspectives)
			) {
				throw new Error('Invalid YAML structure from OpenAI response');
			}

			logger.info('Successfully parsed YAML response', {
				perspectivesCount: parsedData.perspectives.length,
				totalPrompts: parsedData.perspectives.reduce(
					(acc, p) => acc + p.prompts.length,
					0,
				),
			});

			return {
				success: true,
				perspectives: parsedData.perspectives,
			};
		} catch (error: any) {
			logger.error('Error generating photo prompts', {
				error: error.message,
				promptId: PhotoPromptsService.PROMPT_ID,
				eventId,
			});

			return {
				success: false,
				error: error.message ?? 'Failed to generate photo prompts',
			};
		}
	}
}

export const photoPromptsService = new PhotoPromptsService();
