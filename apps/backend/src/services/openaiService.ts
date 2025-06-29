import { openai } from '@config/openai';
import logger from '@config/logger';

export class OpenAIService {
	async classifyEvent(title: string, description?: string): Promise<string> {
		try {
			const prompt = `Classify this social event with ONE descriptive word that best captures the type of event:

Title: "${title}"
${description ? `Description: "${description}"` : ''}

This is for a social app where friends create events to hang out together. Respond with exactly ONE word that describes the event type.`;

			const response = await openai.chat.completions.create({
				model: 'gpt-3.5-turbo',
				messages: [
					{
						role: 'user',
						content: prompt
					}
				],
				max_tokens: 10,
				temperature: 0.3,
			});

			const classification = response.choices[0]?.message?.content?.trim() ?? 'Social';
			
			logger.info('Event classified', { 
				title: title.substring(0, 50),
				classification 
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