import { openai } from '@config/openai';
import logger from '@config/logger';
import { objectCamelToSnakeCase } from '@utilities';
import type {
	PhotoPromptDistributionResponse,
	PhotoPromptGenerationResponse,
} from '@app-types/promptDistribution';
import { Locale } from '@flow/shared/enums';

export class OpenAIService {
	// Prompt ID mapping for locale-specific photo prompt generation
	private readonly PHOTO_PROMPT_GENERATION_IDS: Record<Locale, string> = {
		[Locale.EN]: 'pmpt_68f6dd19f3e88196a6b904118516853801d8e81486172a42',
		[Locale.ES]: 'pmpt_68f6e6c49c8881949655708c4d9191cb03557faa7780f5d7',
	};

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

	async photoPromptDistribution(variables: {
		title: string;
		eventType: string;
		participantCount: string;
		startDate: Date;
		endDate: Date;
		duration: string;
		timePeriod: string;
		weekday: string;
		city: string;
		venueType: string;
		weatherImpact: string;
		description?: string | null;
	}): Promise<PhotoPromptDistributionResponse> {
		const PHOTO_PROMPT_DISTRIBUTION_PROMPT_ID = 'pmpt_68f6d9ca1db48196a24c0900c8e8967506b40eb4e8b4c9fe';
		try {
			const response = await openai.responses.create({
				prompt: {
					id: PHOTO_PROMPT_DISTRIBUTION_PROMPT_ID,
					variables: objectCamelToSnakeCase({
						title: variables.title.trim(),
						eventType: variables.eventType,
						participantCount: variables.participantCount,
						startDate: variables.startDate.toISOString(),
						endDate: variables.endDate.toISOString(),
						duration: variables.duration,
						timePeriod: variables.timePeriod,
						weekday: variables.weekday,
						city: variables.city,
						venueType: variables.venueType,
						weatherImpact: variables.weatherImpact,
						description: variables.description?.trim() ?? '',
					}),
				},
			});

			const responseContent = response.output_text;

			if (!responseContent) {
				throw new Error('No response from OpenAI');
			}

			const distributionData: PhotoPromptDistributionResponse = JSON.parse(responseContent);

			logger.info('Photo prompt distribution generated', {
				title: variables.title.substring(0, 50),
				totalMissions: distributionData.totalMissions,
				missionsPerUser: distributionData.missionsPerUser,
				assignmentsCount: distributionData.assignments.length,
			});

			return distributionData;
		} catch (error: any) {
			logger.error('Error generating photo prompt distribution', {
				error: error.message,
				title: variables.title.substring(0, 50),
				eventType: variables.eventType,
				participantCount: variables.participantCount,
			});

			throw error;
		}
	}

	async photoPromptGeneration(
		locale: Locale,
		variables: {
			title: string;
			eventType: string;
			duration: string;
			participantCount: string;
			locationName: string;
			assignmentsJson: string;
			timePeriod: string;
			weekday: string;
			venueType: string;
			weatherCondition: string;
			description?: string | null;
		},
	): Promise<PhotoPromptGenerationResponse> {
		// TODO: Remove hard-coded value for Locale afte adhoc test
		const promptId = this.PHOTO_PROMPT_GENERATION_IDS[Locale.ES];

		if (!promptId) {
			throw new Error(`Unsupported locale: ${locale}`);
		}

		try {
			const response = await openai.responses.create({
				prompt: {
					id: promptId,
					variables: objectCamelToSnakeCase({
						...variables,
					}),
				},
			});

			const responseContent = response.output_text;

			if (!responseContent) {
				throw new Error('No response from OpenAI');
			}

			const promptsData: PhotoPromptGenerationResponse = JSON.parse(responseContent);

			logger.info('Photo prompts generated', {
				locale,
				title: variables.title.substring(0, 50),
				promptCount: promptsData.missions.length,
			});

			return promptsData;
		} catch (error: any) {
			logger.error('Error generating photo prompts', {
				error: error.message,
				locale,
				title: variables.title.substring(0, 50),
				eventType: variables.eventType,
				participantCount: variables.participantCount,
			});

			throw error;
		}
	}
}

export const openaiService = new OpenAIService();
