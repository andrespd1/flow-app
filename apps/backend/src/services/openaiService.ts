import { openai } from '@config/openai';
import logger from '@config/logger';
import { objectCamelToSnakeCase } from '@utilities';

export class OpenAIService {
	async classifyEvent(
		title: string,
		startDate: Date,
		description?: string,
	): Promise<string> {
		const CLASSIFY_EVENT_PROMPT_ID =
			'pmpt_686178e9b1ec81958d2226d25ac3452e07aa690825fa9110';
		try {
			const response = await openai.responses.create({
				prompt: {
					id: CLASSIFY_EVENT_PROMPT_ID,
					variables: objectCamelToSnakeCase({
						title: title.trim(),
						description: description?.trim() ?? '',
						startDate: startDate.toISOString(),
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
}

export const openaiService = new OpenAIService();
