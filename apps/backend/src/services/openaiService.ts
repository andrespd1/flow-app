import { openai } from '@config/openai';
import logger from '@config/logger';
import { objectCamelToSnakeCase } from '@utilities';
import { ResponseCreateParamsBase } from 'openai/resources/responses/responses.js';

export class OpenAIService {
	async classifyEvent(title: string, startDateUtc: Date, description?: string): Promise<string> {
		const CLASSIFY_EVENT_PROMPT_ID = 'pmpt_686178e9b1ec81958d2226d25ac3452e07aa690825fa9110';
		try {
			const response = await openai.responses.create({
				prompt: {
					id: CLASSIFY_EVENT_PROMPT_ID,
					variables: objectCamelToSnakeCase({
						title: title.trim(),
						description: description?.trim() ?? '',
						startDateUtc: startDateUtc.toISOString(),
					}),
				},
			});

			const classification = response.output_text;

			logger.info('Event classified', {
				title: title.substring(0, 50),
				classification,
			});

			return classification;
		} catch (error: any) {
			logger.error('Error classifying event', {
				error: error.message,
				title: title.substring(0, 50),
			});

			return 'Social';
		}
	}

	async createResponse(
		promptId: string,
		variables?: Record<string, any>,
		options?: { serviceTier?: ResponseCreateParamsBase['service_tier'] },
	) {
		return await openai.responses.create({
			prompt: {
				id: promptId,
				variables: objectCamelToSnakeCase(variables),
			},
			service_tier: options?.serviceTier,
		});
	}

	async renderLocales(variables: { targetLocale: string; tonePolicy: string; specsJson: string }) {
		try {
			const response = await openai.responses.create({
				prompt: {
					id: PROMPT_JOBS.RENDER_LOCALES,
					variables: objectCamelToSnakeCase(variables),
				},
			});

			logger.info('RENDER_LOCALES prompt executed', {
				targetLocale: variables.targetLocale,
				tonePolicy: variables.tonePolicy,
				status: response.status,
			});

			return response;
		} catch (error: any) {
			logger.error('Error executing RENDER_LOCALES prompt', {
				error: error.message,
				targetLocale: variables.targetLocale,
			});

			throw error;
		}
	}
}

export const openaiService = new OpenAIService();

export const PROMPT_JOBS = {
	QUALITY_GATE: 'pmpt_696c4c3735bc8195bf675d3ee97f48180267f01d34419722',
	BUDGET_PROPOSAL: 'pmpt_696c51befeec8195bae9021d686319b50f37d20f55bf3bcf',
	SPEC_POOL: 'pmpt_696c546c78c08194ab55f3b35e96745d0d90fd3e149a98cd',
	CRITIC: 'pmpt_696e9cb1794c8195b81361e399f4a6660712fec86c3ceebb',
	REWRITE: 'pmpt_696e9d1fbc6c8197960b54ea262058b9019bec240ddc740a',
	RENDER_LOCALES: 'pmpt_696c5ea11b90819090a3d66ef813dd2e0f623ba952e7213e',
};
