import { openai } from '@config/openai';
import logger from '@config/logger';
import yaml from 'js-yaml';
import { objectCamelToSnakeCase } from '@utilities/caseConverter';
import type {
	GeneratePromptsRequest,
	GeneratePromptsResponse,
	Perspective,
} from '@flow/shared';

export class PhotoPromptsService {
	async generatePhotoPrompts({
		promptId,
		variables,
	}: GeneratePromptsRequest): Promise<GeneratePromptsResponse> {
		try {
			logger.info('Generating photo prompts with OpenAI', {
				promptId,
				title: variables.title,
				eventType: variables.eventType,
			});

			// Convert camelCase variables to snake_case for OpenAI prompt
			const snakeCaseVariables = objectCamelToSnakeCase(variables);

			const response = await openai.responses.create({
				prompt: {
					id: promptId,
					version: '3',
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
				promptId,
				title: variables.title,
			});

			return {
				success: false,
				error: error.message ?? 'Failed to generate photo prompts',
			};
		}
	}
}

export const photoPromptsService = new PhotoPromptsService();
