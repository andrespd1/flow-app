import logger from '@config/logger';
import { DateTime } from 'luxon';
import { createInTimezone, getUtcNow, shuffleArray } from '@utilities';
import { prisma } from '@config/db-client';
import { EVENT_ERRORS, OPERATION_ERRORS, PROMPT_ERRORS } from '@constants/messages';
import type {
	GenerateAndDistributePromptsResponse,
	GetEventPhotoPromptsResponse,
} from '@flow/shared/responses';
import type {
	PhotoPromptDistributionResponse,
	PhotoPromptGenerationResponse,
	PhotoPrompt as GeneratedPhotoPrompt,
	EventParticipant,
	PromptAssignment,
} from '@app-types/promptDistribution';
import { openaiService, PROMPT_JOBS } from './openaiService';
import { Locale } from '@flow/shared/enums';
import {
	Event,
	EventPromptPipelineRun,
	LocationPlace,
	Prisma,
	PromptPipelineRunStatus,
	PromptPipelineStepStatus,
} from '@prisma/client';
import type { WeatherData } from '@flow/shared/entities';
import { getDayOfWeek, getTimePeriodFromDate } from '@src/utilities/_dateUtils';
import {
	parseBudgetProposalResponse,
	parseFlowCriticResponse,
	parseFlowRewriteResponse,
	parseQualityGateResponse,
	parseSpecPoolResponse,
} from '@src/schemas/openai.schema';
import {
	pipelineStepExecutor,
	pipelineConcurrencyGuard,
	pipelinePrerequisiteValidator,
	distributionService,
} from './pipeline';
import { PIPELINE_RETRY_CONFIG, PIPELINE_TRIGGER_SOURCES } from '@constants/pipeline';
import { localeRenderingService } from './LocaleRenderingService';

export class PhotoPromptsService {
	/**
	 * Main orchestration method: Generates and distributes photo prompts using two-step OpenAI process
	 * Implements state machine with retry logic and cost optimization
	 */
	async generateAndDistributePhotoPrompts(eventId: string): Promise<GenerateAndDistributePromptsResponse> {
		try {
			// Step 0: Get or create state record
			let state = await prisma.eventPromptGeneration.findUnique({
				where: { eventId },
			});

			// Fetch event data (needed for all steps)
			const event = await prisma.event.findUnique({
				where: { id: eventId },
				include: {
					locationPlace: true,
					creator: {
						select: {
							language: true,
						},
					},
					invitations: {
						where: {
							status: { in: ['ACCEPTED', 'HOST'] },
						},
					},
					weatherCache: {
						orderBy: {
							fetchedAtUtc: 'desc',
						},
						take: 1,
					},
				},
			});

			if (!event) {
				logger.warn('Prompt generation attempted for non-existent event', {
					eventId,
				});
				return {
					success: false,
					error: EVENT_ERRORS.NOT_FOUND,
				};
			}

			// Determine locale
			const locale = this.getUserLocale(event);

			// Create state record if doesn't exist
			state ??= await prisma.eventPromptGeneration.create({
				data: {
					eventId,
					status: 'DISTRIBUTION_PENDING',
					locale,
					attemptCount: 0,
				},
			});

			// Check if already completed
			if (state.status === 'SUCCESS') {
				logger.warn('Prompts already generated for this event', {
					eventId,
				});
				return {
					success: false,
					error: PROMPT_ERRORS.ALREADY_GENERATED,
				};
			}

			// Calculate duration in hours
			const startDate = createInTimezone(event.startDateUtc.toISOString(), event.timezone);
			const endDate = createInTimezone(event.endDateUtc.toISOString(), event.timezone);
			const durationHours = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60));

			// Get participant count (including HOST invitation)
			const participantCount = event.invitations.length;

			// Calculate time context from startDateUtc
			const timePeriod = getTimePeriodFromDate(event.startDateUtc, event.timezone);
			const weekday = getDayOfWeek(event.startDateUtc, event.timezone);

			// Extract location context
			const city = event.locationPlace.city ?? 'Unknown';
			const venueType = event.locationPlace.primaryType ?? '';

			// Calculate weather impact
			const weatherImpact = this.calculateWeatherImpact(event.eventType, event.locationPlace.primaryType);

			logger.info('Calculated distribution context', {
				eventId,
				timePeriod,
				weekday,
				city,
				venueType,
				weatherImpact,
			});

			// Step 1: Distribution (skip if already completed)
			let distributionData: PhotoPromptDistributionResponse;
			if (
				state.status === 'DISTRIBUTION_PENDING' ||
				(state.status === 'FAILED' && !state.distributionResponse)
			) {
				logger.info('Executing distribution step', { eventId });

				distributionData = await this.executeDistributionStep(
					eventId,
					{
						title: event.title,
						eventType: event.eventType,
						participantCount: participantCount.toString(),
						startDate: startDate,
						endDate: endDate,
						duration: durationHours.toString(),
						timePeriod,
						weekday,
						city,
						venueType,
						weatherImpact,
						description: event.description,
					},
					event.timezone,
				);

				// Save distribution response
				state = await prisma.eventPromptGeneration.update({
					where: { eventId },
					data: {
						status: 'DISTRIBUTION_COMPLETE',
						distributionResponse: distributionData as any,
						attemptCount: { increment: 1 },
						lastAttemptAtUtc: getUtcNow(),
					},
				});

				logger.info('Distribution step completed and cached', {
					eventId,
					totalMissions: distributionData.totalMissions,
				});
			} else {
				logger.info('Distribution already completed, reusing cached response', {
					eventId,
				});
				distributionData = state.distributionResponse as any as PhotoPromptDistributionResponse;
			}

			// Step 2: Generation (skip if already completed)
			let generationData: PhotoPromptGenerationResponse;
			if (
				state.status === 'DISTRIBUTION_COMPLETE' ||
				(state.status === 'FAILED' && !state.generationResponse)
			) {
				logger.info('Executing generation step', { eventId });

				const assignmentsJson = JSON.stringify(distributionData.assignments);
				const detailedLocation = this.buildEnhancedLocationString(event.locationPlace);

				// Calculate weather condition for generation
				const weatherCondition = this.formatWeatherCondition(event.weatherCache, weatherImpact);

				logger.info('Using enhanced location data for prompt generation', {
					eventId,
					originalDisplayName: event.locationPlace.displayName,
					enhancedLocation: detailedLocation,
					placeType: event.locationPlace.primaryType,
					city: event.locationPlace.city,
					country: event.locationPlace.country,
				});

				logger.info('Calculated generation context', {
					eventId,
					timePeriod,
					weekday,
					venueType,
					weatherCondition: weatherCondition.substring(0, 50),
				});

				generationData = await this.executeGenerationStep(
					eventId,
					{
						title: event.title,
						eventType: event.eventType,
						duration: durationHours.toString(),
						participantCount: participantCount.toString(),
						locationName: detailedLocation,
						assignmentsJson,
						timePeriod,
						weekday,
						venueType,
						weatherCondition,
						description: event.description,
					},
					locale,
				);

				// Save generation response
				await prisma.eventPromptGeneration.update({
					where: { eventId },
					data: {
						status: 'GENERATION_COMPLETE',
						generationResponse: generationData as any,
						attemptCount: { increment: 1 },
						lastAttemptAtUtc: getUtcNow(),
					},
				});

				logger.info('Generation step completed and cached', {
					eventId,
					promptsCount: generationData?.missions.length,
				});
			} else {
				logger.info('Generation already completed, reusing cached response', {
					eventId,
				});
				generationData = state.generationResponse as any as PhotoPromptGenerationResponse;
			}

			// Step 3: Save to database (within transaction)
			const { createdPrompts, createdNotifications } = await prisma.$transaction(async (tx) => {
				// Get user placeholder mapping
				const userMapping = await this.getUserPlaceholderMapping(eventId);

				// Save prompts and notifications
				const result = await this.savePromptsAndNotifications(
					generationData.missions,
					distributionData.assignments,
					eventId,
					event.title,
					event.timezone,
					userMapping,
					tx,
				);

				// Mark state as SUCCESS
				await tx.eventPromptGeneration.update({
					where: { eventId },
					data: {
						status: 'SUCCESS',
					},
				});

				return result;
			});

			logger.info('All prompts and notifications saved successfully', {
				eventId,
				createdPrompts,
				createdNotifications,
			});

			return {
				success: true,
				createdPromptsCount: createdPrompts,
				createdNotificationsCount: createdNotifications,
			};
		} catch (error: any) {
			// Save error state
			await prisma.eventPromptGeneration
				.update({
					where: { eventId },
					data: {
						status: 'FAILED',
						lastError: error.message,
						lastAttemptAtUtc: getUtcNow(),
					},
				})
				.catch((err: any) => {
					logger.error('Failed to save error state', {
						eventId,
						error: err.message,
					});
				});

			logger.error('Error generating and distributing photo prompts', {
				error: error.message,
				eventId,
			});

			return {
				success: false,
				error: error.message ?? OPERATION_ERRORS.FAILED_TO_CREATE,
			};
		}
	}

	/**
	 * Calculate weather impact level based on event type and venue type
	 */
	private calculateWeatherImpact(eventType: string, venueType: string | null): string {
		const outdoorEventTypes = ['outdoor', 'sports', 'travel', 'beach'];
		const outdoorVenueTypes = ['rooftop', 'terrace', 'garden', 'rooftop_bar', 'park'];

		// HIGH impact: outdoor event types
		if (outdoorEventTypes.includes(eventType.toLowerCase())) {
			return 'HIGH';
		}

		// MEDIUM impact: outdoor venue types
		if (venueType) {
			const normalizedVenueType = venueType.toLowerCase().replaceAll('_', '');
			const normalizedOutdoorVenues = outdoorVenueTypes.map((v) => v.replaceAll('_', ''));

			if (normalizedOutdoorVenues.some((v) => normalizedVenueType.includes(v))) {
				return 'MEDIUM';
			}
		}

		// LOW impact: indoor events
		return 'LOW';
	}

	/**
	 * Format weather data as natural language description
	 * Returns "Weather is not relevant" if no data or impact is LOW
	 */
	private formatWeatherCondition(weatherCache: any[] | undefined, weatherImpact: string): string {
		if (weatherImpact === 'LOW' || !weatherCache || weatherCache.length === 0) {
			return 'Weather is not relevant';
		}

		const cache = weatherCache[0];
		const weather = cache.data as WeatherData;

		if (!weather?.condition) {
			return 'Weather is not relevant';
		}

		// Format: "Partly Cloudy, 75°F (feels like 78°F), ranging 70-82°F"
		const parts: string[] = [weather.condition];

		if (weather.temperature) {
			parts.push(`${Math.round(weather.temperature)}°F`);
		}

		if (weather.feelsLike && weather.feelsLike !== weather.temperature) {
			parts[parts.length - 1] += ` (feels like ${Math.round(weather.feelsLike)}°F)`;
		}

		if (weather.minTemperature && weather.maxTemperature) {
			parts.push(`ranging ${Math.round(weather.minTemperature)}-${Math.round(weather.maxTemperature)}°F`);
		}

		return parts.join(', ');
	}

	/**
	 * Execute Step 1: Distribution
	 */
	private async executeDistributionStep(
		eventId: string,
		variables: {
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
		},
		timezone: string,
	): Promise<PhotoPromptDistributionResponse> {
		try {
			const result = await openaiService.photoPromptDistribution({
				title: variables.title,
				eventType: variables.eventType,
				participantCount: variables.participantCount,
				startDate: variables.startDate,
				endDate: variables.endDate,
				duration: variables.duration,
				timePeriod: variables.timePeriod,
				weekday: variables.weekday,
				city: variables.city,
				venueType: variables.venueType,
				weatherImpact: variables.weatherImpact,
				description: variables.description,
			});

			// Validate response
			if (!result.assignments || result.assignments.length === 0) {
				throw new Error('Invalid distribution response - no assignments');
			}

			logger.info('Distribution step completed', {
				eventId,
				timezone,
				timePeriod: variables.timePeriod,
				weekday: variables.weekday,
				weatherImpact: variables.weatherImpact,
			});

			return result;
		} catch (error: any) {
			logger.error('Error in distribution step', {
				eventId,
				error: error.message,
			});
			throw error;
		}
	}

	/**
	 * Execute Step 2: Generation
	 */
	private async executeGenerationStep(
		eventId: string,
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
		locale: Locale,
	): Promise<PhotoPromptGenerationResponse> {
		try {
			const result = await openaiService.photoPromptGeneration(locale, {
				title: variables.title,
				eventType: variables.eventType,
				duration: variables.duration,
				participantCount: variables.participantCount,
				locationName: variables.locationName,
				assignmentsJson: variables.assignmentsJson,
				timePeriod: variables.timePeriod,
				weekday: variables.weekday,
				venueType: variables.venueType,
				weatherCondition: variables.weatherCondition,
				description: variables.description,
			});

			// Validate response
			if (!result.missions || result.missions.length === 0) {
				throw new Error('Invalid generation response - no missions');
			}

			return result;
		} catch (error: any) {
			logger.error('Error in generation step', {
				eventId,
				error: error.message,
			});
			throw error;
		}
	}

	/**
	 * Determine user locale based on creator's language preference
	 */
	private getUserLocale(event: any): Locale {
		const creatorLanguage = event.creator?.language?.toLowerCase();

		if (creatorLanguage === 'es' || creatorLanguage === 'spanish') {
			return Locale.ES;
		}

		return Locale.EN; // Default to English
	}

	/**
	 * Build enhanced location string from LocationPlace data for improved AI context
	 * Combines displayName, neighborhood, city, country, and place type into a rich description
	 *
	 * @example
	 * Input: { displayName: "Central Park", city: "New York", country: "United States", primaryType: "park" }
	 * Output: "Central Park, New York, United States (park)"
	 */
	private buildEnhancedLocationString(locationPlace: any): string {
		const parts: string[] = [];

		// Always include the display name
		if (locationPlace.displayName) {
			parts.push(locationPlace.displayName);
		}

		// Add neighborhood if available and not already in display name
		if (
			locationPlace.neighborhood &&
			!locationPlace.displayName?.toLowerCase().includes(locationPlace.neighborhood.toLowerCase())
		) {
			parts.push(locationPlace.neighborhood);
		}

		// Add city if available and not already in display name
		if (
			locationPlace.city &&
			!locationPlace.displayName?.toLowerCase().includes(locationPlace.city.toLowerCase())
		) {
			parts.push(locationPlace.city);
		}

		// Add country for geographical context
		if (locationPlace.country) {
			parts.push(locationPlace.country);
		}

		// Add primary place type in parentheses for context (e.g., park, restaurant, museum)
		if (locationPlace.primaryType) {
			const readableType = locationPlace.primaryType.replaceAll('_', ' ');
			parts.push(`(${readableType})`);
		}

		const enhancedString = parts.join(', ');

		logger.debug('Built enhanced location string', {
			displayName: locationPlace.displayName,
			enhancedString,
			city: locationPlace.city,
			country: locationPlace.country,
			primaryType: locationPlace.primaryType,
		});

		return enhancedString || locationPlace.displayName || 'Unknown location';
	}

	/**
	 * Resolve user IDs from placeholder strings
	 */
	private resolveUserIdsFromPlaceholders(
		placeholders: string[],
		userMapping: Map<string, { id: string; name: string }>,
	): string[] {
		const userIds: string[] = [];

		for (const placeholder of placeholders) {
			const user = userMapping.get(placeholder);
			if (user) {
				userIds.push(user.id);
			} else {
				logger.warn('Unresolved placeholder', { placeholder });
			}
		}

		return userIds;
	}

	/**
	 * Find the matching assignment for a mission based on timestamp and assignedTo
	 */
	private findMatchingAssignment(
		mission: GeneratedPhotoPrompt,
		assignments: PromptAssignment[],
	): PromptAssignment | undefined {
		// Create sorted copies to avoid mutating original arrays
		const missionAssigned = [...mission.assignedTo].sort((a, b) => a.localeCompare(b));

		return assignments.find((assignment) => {
			const assignmentUsers = [...assignment.assignedTo].sort((a, b) => a.localeCompare(b));
			return (
				assignment.timestamp === mission.timestamp &&
				JSON.stringify(assignmentUsers) === JSON.stringify(missionAssigned)
			);
		});
	}

	/**
	 * Save prompts and notifications to database
	 */
	private async savePromptsAndNotifications(
		prompts: GeneratedPhotoPrompt[],
		assignments: PromptAssignment[],
		eventId: string,
		eventTitle: string,
		timezone: string,
		userMapping: Map<string, { id: string; name: string }>,
		tx: Prisma.TransactionClient,
	): Promise<{ createdPrompts: number; createdNotifications: number }> {
		let createdPromptsCount = 0;
		let createdNotificationsCount = 0;

		for (const promptData of prompts) {
			// Find the matching assignment to get perspective and other metadata
			const matchingAssignment = this.findMatchingAssignment(promptData, assignments);

			if (!matchingAssignment) {
				logger.warn('No matching assignment found for mission', {
					timestamp: promptData.timestamp,
					assignedTo: promptData.assignedTo,
				});
				continue;
			}

			// Resolve user IDs from placeholders
			const userIds = this.resolveUserIdsFromPlaceholders(promptData.assignedTo, userMapping);

			if (userIds.length === 0) {
				logger.warn('No users resolved for prompt', {
					perspective: matchingAssignment.perspective,
					placeholders: promptData.assignedTo,
				});
				continue;
			}

			// Replace placeholders in prompt text
			const finalPromptText = this.replacePlaceholders(promptData.mission, userMapping);

			// Determine if shared (multiple users assigned)
			const isShared = userIds.length > 1;

			try {
				const scheduledAtUtc = new Date(promptData.timestamp);

				// Convert to UTC for notification scheduling
				const scheduledForUtc = DateTime.fromJSDate(scheduledAtUtc, { zone: timezone }).toUTC().toJSDate();

				// First user is the prompt owner, rest are in sharedWith
				const primaryUserId = userIds[0];
				const sharedWith = isShared ? userIds.slice(1) : [];

				const savedPrompt = await tx.photoPrompt.create({
					data: {
						eventId,
						userId: primaryUserId,
						perspective: matchingAssignment.perspective,
						description: finalPromptText,
						scheduledAtUtc,
						timezone,
						isShared,
						sharedWith,
						isDualCamera: true,
					},
				});

				createdPromptsCount++;

				for (const userId of userIds) {
					await tx.notification.create({
						data: {
							userId,
							eventId,
							type: 'PHOTO_PROMPT',
							title: `Photo Prompt for ${eventTitle}`,
							body: `Time for a photo: ${finalPromptText}`,
							scheduledForUtc,
							data: {
								promptId: savedPrompt.id,
								perspective: matchingAssignment.perspective,
							},
						},
					});

					createdNotificationsCount++;
				}
			} catch (error: any) {
				logger.error('Error saving prompt or creating notification', {
					error: error.message,
					eventId,
					userIds,
					perspective: matchingAssignment.perspective,
					promptText: promptData.mission.substring(0, 50),
				});
			}
		}

		return {
			createdPrompts: createdPromptsCount,
			createdNotifications: createdNotificationsCount,
		};
	}

	/**
	 * Get event participants and create placeholder mapping
	 */
	private async getEventParticipants(eventId: string): Promise<EventParticipant[]> {
		try {
			const event = await prisma.event.findUnique({
				where: { id: eventId },
				include: {
					creator: {
						select: {
							id: true,
							name: true,
						},
					},
					invitations: {
						where: {
							status: { in: ['ACCEPTED', 'HOST'] },
						},
						include: {
							invitedUser: {
								select: {
									id: true,
									name: true,
								},
							},
						},
					},
				},
			});

			if (!event) {
				logger.warn('Event not found when getting participants', { eventId });
				return [];
			}

			const participants: EventParticipant[] = [];

			// Add creator
			participants.push({
				id: event.creator.id,
				name: event.creator.name,
				isCreator: true,
			});

			// Add invited users (excluding creator if they somehow got invited)
			for (const invitation of event.invitations) {
				if (invitation.invitedUser.id !== event.creator.id) {
					participants.push({
						id: invitation.invitedUser.id,
						name: invitation.invitedUser.name,
						isCreator: false,
					});
				}
			}

			logger.info('Retrieved event participants', {
				eventId,
				participantsCount: participants.length,
				creatorId: event.creatorId,
			});

			return participants;
		} catch (error: any) {
			logger.error('Error getting event participants', {
				error: error.message,
				eventId,
			});
			return [];
		}
	}

	/**
	 * Create mapping from placeholders to user data
	 */
	private async getUserPlaceholderMapping(
		eventId: string,
	): Promise<Map<string, { id: string; name: string }>> {
		const participants = await this.getEventParticipants(eventId);
		const mapping = new Map<string, { id: string; name: string }>();

		// Shuffle participants for random assignment
		const shuffledParticipants = shuffleArray([...participants]);

		// Map host
		const creator = shuffledParticipants.find((p) => p.isCreator);
		if (creator) {
			mapping.set('host', { id: creator.id, name: creator.name });
		}

		// Map user_N placeholders
		for (const [index, participant] of shuffledParticipants.entries()) {
			mapping.set(`user_${index + 1}`, {
				id: participant.id,
				name: participant.name,
			});
		}

		logger.info('Created user placeholder mapping', {
			eventId,
			participantsCount: participants.length,
			mappingSize: mapping.size,
		});

		return mapping;
	}

	/**
	 * Replace user placeholders in text with actual names
	 */
	private replacePlaceholders(text: string, userMapping: Map<string, { id: string; name: string }>): string {
		let result = text;

		// Replace all user_ placeholders and host with actual names
		for (const [placeholder, user] of userMapping.entries()) {
			const regex = new RegExp(String.raw`\b${placeholder}\b`, 'g');
			result = result.replace(regex, user.name);
		}

		return result;
	}

	/**
	 * Get photo prompts for a specific user and event
	 */
	async getEventPhotoPromptsForUser(eventId: string, userId: string): Promise<GetEventPhotoPromptsResponse> {
		try {
			logger.info('Getting photo prompts for user', { eventId, userId });

			// Verify user has access to this event
			const event = await prisma.event.findUnique({
				where: { id: eventId },
				select: {
					id: true,
					creatorId: true,
					invitations: {
						where: {
							invitedUserId: userId,
							status: { in: ['ACCEPTED', 'HOST'] },
						},
						select: { id: true },
					},
				},
			});

			if (!event) {
				logger.warn('Photo prompts requested for non-existent event', {
					eventId,
					userId,
				});
				return {
					success: false,
					error: EVENT_ERRORS.NOT_FOUND,
				};
			}

			// Check if user has access
			const hasAccess = event.creatorId === userId || event.invitations.length > 0;
			if (!hasAccess) {
				logger.warn('User attempted to access photo prompts without permission', { eventId, userId });
				return {
					success: false,
					error: PROMPT_ERRORS.NOT_AUTHORIZED_TO_VIEW,
				};
			}

			// Get all photo prompts for this user and event (owned OR shared with them)
			const photoPrompts = await prisma.photoPrompt.findMany({
				where: {
					eventId,
					OR: [{ userId }, { sharedWith: { has: userId } }],
					deletedAtUtc: null,
				},
				orderBy: {
					scheduledAtUtc: 'asc',
				},
			});

			logger.info('Retrieved photo prompts for user', {
				eventId,
				userId,
				promptsCount: photoPrompts.length,
			});

			return {
				success: true,
				photoPrompts: photoPrompts.map((prompt) => ({
					id: prompt.id,
					perspective: prompt.perspective,
					description: prompt.description,
					scheduledAtUtc: prompt.scheduledAtUtc.toISOString(),
					timezone: prompt.timezone,
					isShared: prompt.isShared,
					sharedWith: prompt.sharedWith,
					isDualCamera: prompt.isDualCamera,
					createdAtUtc: prompt.createdAtUtc.toISOString(),
				})),
			};
		} catch (error: any) {
			logger.error('Error getting photo prompts for user', {
				error: error.message,
				eventId,
				userId,
			});

			return {
				success: false,
				error: OPERATION_ERRORS.FAILED_TO_GET,
			};
		}
	}

	async startPhotoPromptGenerationPipeline(
		event: Event,
		location: LocationPlace,
		participantsCount: number,
		triggerSource: string = PIPELINE_TRIGGER_SOURCES.EVENT_CREATED,
	) {
		let lockResult: any = null;

		try {
			const validation = await pipelinePrerequisiteValidator.validate(event.id);
			if (!validation.valid) {
				logger.error('Pipeline prerequisites validation failed', {
					eventId: event.id,
					error: validation.error,
				});
				return;
			}

			lockResult = await pipelineConcurrencyGuard.acquireLock(
				event.id,
				event.promptEventVersion,
				event.promptPlanVersion,
				'AUTO',
				triggerSource,
			);

			if (!lockResult.acquired) {
				logger.info('Pipeline already running, returning silently', {
					eventId: event.id,
					existingRunId: lockResult.run?.id,
				});
				return;
			}

			const pipelineRun = lockResult.run!;
			const eventContext = this.buildEventContext(event, location, participantsCount);

			const qualityGateResult = await this.executeQualityGateStepWithExecutor(pipelineRun, eventContext);
			if (!qualityGateResult.success) {
				await pipelineConcurrencyGuard.markAsFailed(
					pipelineRun.id,
					qualityGateResult.error || 'Quality gate validation failed',
				);
				return;
			}

			const budgetProposal = await this.executeBudgetProposalStepWithExecutor(
				pipelineRun,
				eventContext,
				qualityGateResult.data,
			);
			if (!budgetProposal.success) {
				await pipelineConcurrencyGuard.markAsFailed(
					pipelineRun.id,
					budgetProposal.error || 'Budget proposal generation failed',
				);
				return;
			}

			const specPool = await this.executeSpecPoolStepWithExecutor(
				pipelineRun,
				event,
				eventContext,
				qualityGateResult.data,
				budgetProposal.data,
			);
			if (!specPool.success) {
				await pipelineConcurrencyGuard.markAsFailed(
					pipelineRun.id,
					specPool.error || 'Spec pool generation failed',
				);
				return;
			}

			await this.persistSpecPool(event.id, specPool.data);

			const criticResult = await this.executeCriticStepWithExecutor(
				pipelineRun,
				eventContext,
				qualityGateResult.data,
				budgetProposal.data,
				specPool.data,
			);
			if (!criticResult.success) {
				await pipelineConcurrencyGuard.markAsFailed(
					pipelineRun.id,
					criticResult.error || 'Critic step failed',
				);
				return;
			}

			const rewriteResult = await this.executeRewriteStepWithExecutor(
				pipelineRun,
				eventContext,
				qualityGateResult.data,
				specPool.data,
				criticResult.data,
			);
			if (!rewriteResult.success) {
				await pipelineConcurrencyGuard.markAsFailed(
					pipelineRun.id,
					rewriteResult.error || 'Rewrite step failed',
				);
				return;
			}

			await this.applyRewriteResults(event.id, specPool.data, criticResult.data, rewriteResult.data);

			const distributionResult = await this.executeDistributionStepWithExecutor(
				pipelineRun,
				budgetProposal.data,
				criticResult.data,
			);
			if (!distributionResult.success) {
				await pipelineConcurrencyGuard.markAsFailed(
					pipelineRun.id,
					distributionResult.error || 'Distribution step failed',
				);
				return;
			}

			const renderLocalesResult = await this.executeRenderLocalesStepWithExecutor(pipelineRun);
			if (!renderLocalesResult.success) {
				await pipelineConcurrencyGuard.markAsFailed(
					pipelineRun.id,
					renderLocalesResult.error || 'Render locales step failed',
				);
				return;
			}

			await pipelineConcurrencyGuard.releaseLock(pipelineRun.id, PromptPipelineRunStatus.SUCCEEDED);

			logger.info('Photo prompt pipeline completed successfully', {
				eventId: event.id,
				pipelineRunId: pipelineRun.id,
				instancesCreated: distributionResult.data?.instancesCreated || 0,
			});
		} catch (error: any) {
			logger.error('Photo prompt pipeline failed', {
				eventId: event.id,
				error: error.message,
				stack: error.stack,
			});

			if (lockResult?.acquired && lockResult.run) {
				await pipelineConcurrencyGuard
					.markAsFailed(lockResult.run.id, error.message || 'Unexpected pipeline failure')
					.catch((err) => {
						logger.error('Failed to mark pipeline as failed', {
							pipelineRunId: lockResult.run.id,
							error: err.message,
						});
					});
			}

			logger.error('Pipeline execution failed, returning gracefully', {
				eventId: event.id,
			});
		}
	}

	async createsPendingPipelineRun(event: Event) {
		const pipelineRun = await prisma.eventPromptPipelineRun.create({
			data: {
				eventId: event.id,
				eventVersion: event.promptEventVersion,
				planVersion: event.promptPlanVersion,
				status: PromptPipelineRunStatus.PENDING,
			},
		});

		if (!pipelineRun) {
			throw new Error('Could not create pipeline run');
		}

		return pipelineRun;
	}

	async createsPendingQualityGatePipelineStep(pipelineRun: EventPromptPipelineRun) {
		const qualityGate = await prisma.eventPromptPipelineStep.create({
			data: {
				pipelineRunId: pipelineRun.id,
				stepKey: 'QUALITY_GATE',
				status: PromptPipelineStepStatus.PENDING,
				model: 'gpt-5-mini',
			},
		});

		if (!qualityGate) {
			throw new Error('Could not create the pending quality gate');
		}
		return qualityGate;
	}

	private buildEventContext(event: Event, location: LocationPlace, participantsCount: number) {
		// calculate localTime
		const localStartDate = createInTimezone(event.startDateUtc.toISOString(), event.timezone);
		const localEndDate = createInTimezone(event.endDateUtc.toISOString(), event.timezone);
		// calculate duration in minutes
		const eventDurationInMinutes = Math.round(
			(localEndDate.getTime() - localStartDate.getTime()) / (1000 * 60),
		);
		// calculate day of the week
		// calculate time of the day
		const timeOfDayBucket = getTimePeriodFromDate(event.startDateUtc, event.timezone);
		const weekday = getDayOfWeek(event.startDateUtc, event.timezone);
		return {
			event: {
				title: event.title,
				description: event.description,
				eventType: event.eventType,
				durationMinutes: eventDurationInMinutes,
				timeOfDayBucket,
				weekday,
				localStartDate,
				localEndDate,
				participantsCount,
			},
			venue: {
				venueType: location.primaryType ?? location.placeTypes,
				cityCountry: location.city && location.country ? `${location.city}, ${location.country}` : null,
			},
		};
	}

	private async persistSpecPool(eventId: string, specPool: any) {
		if (!specPool?.missions || specPool.missions.length === 0) {
			logger.warn('No missions to persist in spec pool', { eventId });
			return;
		}

		await prisma.$transaction(async (tx) => {
			const createPromises = specPool.missions.map((mission: any) =>
				tx.photoPromptSpec.create({
					data: {
						eventId,
						specId: mission.specId,
						phase: mission.phase,
						shotType: mission.shotType,
						socialRisk: mission.socialRisk,
						tags: mission.tags,
						idempotencyKey: mission.idempotencyKey,
						specVersion: 1,
						specJson: mission,
					},
				}),
			);

			await Promise.all(createPromises);

			logger.info('Persisted spec pool missions', {
				eventId,
				missionsCount: specPool.missions.length,
			});
		});
	}

	private async applyRewriteResults(eventId: string, specPool: any, criticResult: any, rewriteResult: any) {
		if (!criticResult?.missions || criticResult.missions.length === 0) {
			logger.warn('No critic decisions to apply', { eventId });
			return;
		}

		await prisma.$transaction(async (tx) => {
			const updatePromises = criticResult.missions.map(async (mission: any) => {
				switch (mission.decision) {
					case 'REWRITE': {
						const rewrite = rewriteResult.rewrites.find((r: any) => r.originalSpecId === mission.specId);
						if (rewrite?.decision === 'REWRITE' && rewrite.revisedSpec) {
							return tx.photoPromptSpec.updateMany({
								where: {
									eventId,
									specId: mission.specId,
								},
								data: {
									tags: rewrite.revisedSpec.tags,
									phase: rewrite.revisedSpec.phase,
									shotType: rewrite.revisedSpec.shotType,
									socialRisk: rewrite.revisedSpec.socialRisk,
									specJson: rewrite.revisedSpec,
								},
							});
						}
						if (rewrite?.decision === 'DROP') {
							return tx.photoPromptSpec.deleteMany({
								where: {
									eventId,
									specId: mission.specId,
								},
							});
						}
						return null;
					}

					case 'DROP':
						return tx.photoPromptSpec.deleteMany({
							where: {
								eventId,
								specId: mission.specId,
							},
						});

					default:
						return null;
				}
			});

			await Promise.all(updatePromises.filter(Boolean));

			const keepCount = criticResult.missions.filter((m: any) => m.decision === 'KEEP').length;
			const rewriteCount = rewriteResult.rewrites.filter((r: any) => r.decision === 'REWRITE').length;
			const dropCount = criticResult.missions.filter((m: any) => m.decision === 'DROP').length;

			logger.info('Applied rewrite results', {
				eventId,
				totalDecisions: criticResult.missions.length,
				keepCount,
				rewriteCount,
				dropCount,
			});
		});
	}

	private async executeQualityGateStepWithExecutor(pipelineRun: EventPromptPipelineRun, eventContext: any) {
		return pipelineStepExecutor.executeStep(
			pipelineRun,
			{
				stepKey: 'QUALITY_GATE',
				model: 'gpt-5-mini',
				retryAttempts: PIPELINE_RETRY_CONFIG.QUALITY_GATE.attempts,
				retryDelayMs: PIPELINE_RETRY_CONFIG.QUALITY_GATE.delayMs,
			},
			{ contextJson: JSON.stringify(eventContext) },
			async (inputs) => {
				const result = await openaiService.createResponse(PROMPT_JOBS.QUALITY_GATE, inputs);

				if (result.status !== 'completed' || !result.output_text) {
					throw new Error(result.error?.message || 'Quality gate execution failed');
				}

				const parsed = parseQualityGateResponse(result.output_text);
				if (!parsed.success) {
					throw new Error('Quality gate response validation failed');
				}

				return parsed.data;
			},
		);
	}

	private async executeBudgetProposalStepWithExecutor(
		pipelineRun: EventPromptPipelineRun,
		eventContext: any,
		qualityGate: any,
	) {
		return pipelineStepExecutor.executeStep(
			pipelineRun,
			{
				stepKey: 'BUDGET_PROPOSAL',
				model: 'gpt-5-mini',
				retryAttempts: PIPELINE_RETRY_CONFIG.BUDGET_PROPOSAL.attempts,
				retryDelayMs: PIPELINE_RETRY_CONFIG.BUDGET_PROPOSAL.delayMs,
			},
			{
				contextJson: JSON.stringify(eventContext),
				qualityGateJson: JSON.stringify(qualityGate),
				totalMissionsMax: String(40),
				missionsPerUserMax: String(Math.min(Math.max(eventContext.event.durationMinutes / 45, 1), 6)),
				missionsPerDayMax: String(6),
				minMinutesBetweenMissionsPerUser: String(45),
				blockFirstMinutes: String(12),
			},
			async (inputs) => {
				const result = await openaiService.createResponse(PROMPT_JOBS.BUDGET_PROPOSAL, inputs);

				if (result.status !== 'completed' || !result.output_text) {
					throw new Error(result.error?.message || 'Budget proposal execution failed');
				}

				const parsed = parseBudgetProposalResponse(result.output_text);
				if (!parsed.success) {
					throw new Error('Budget proposal response validation failed');
				}

				return parsed.data;
			},
		);
	}

	private async executeSpecPoolStepWithExecutor(
		pipelineRun: EventPromptPipelineRun,
		event: Event,
		eventContext: any,
		qualityGate: any,
		budgetProposal: any,
	) {
		return pipelineStepExecutor.executeStep(
			pipelineRun,
			{
				stepKey: 'SPEC_POOL',
				model: 'gpt-5.1',
				retryAttempts: PIPELINE_RETRY_CONFIG.SPEC_POOL.attempts,
				retryDelayMs: PIPELINE_RETRY_CONFIG.SPEC_POOL.delayMs,
			},
			{
				eventSeed: event.id,
				contextJson: JSON.stringify(eventContext),
				qualityGateJson: JSON.stringify(qualityGate),
				budgetProposalJson: JSON.stringify(budgetProposal),
				supportedShotTypesJson: JSON.stringify([
					'GROUP_SELFIE',
					'CANDID',
					'DETAIL',
					'TWO_PERSPECTIVE',
					'REACTION',
					'STORY',
					'LOCATION_ESTABLISHING',
				]),
				supportedTonesJson: JSON.stringify(['PLAYFUL', 'CINEMATIC', 'DOCUMENTARY']),
			},
			async (inputs) => {
				const result = await openaiService.createResponse(PROMPT_JOBS.SPEC_POOL, inputs);

				if (result.status !== 'completed' || !result.output_text) {
					throw new Error(result.error?.message || 'Spec pool execution failed');
				}

				const parsed = parseSpecPoolResponse(result.output_text);
				if (!parsed.success) {
					throw new Error('Spec pool response validation failed');
				}

				return parsed.data;
			},
		);
	}

	private async executeCriticStepWithExecutor(
		pipelineRun: EventPromptPipelineRun,
		eventContext: any,
		qualityGate: any,
		budgetProposal: any,
		specPool: any,
	) {
		return pipelineStepExecutor.executeStep(
			pipelineRun,
			{
				stepKey: 'CRITIC',
				model: 'gpt-5-mini',
				retryAttempts: PIPELINE_RETRY_CONFIG.CRITIC.attempts,
				retryDelayMs: PIPELINE_RETRY_CONFIG.CRITIC.delayMs,
			},
			{
				contextJson: JSON.stringify(eventContext),
				qualityGateJson: JSON.stringify(qualityGate),
				varietyConstraintsJson: JSON.stringify({
					required_phase_coverage: ['ARRIVAL', 'WARMUP', 'PEAK', 'CLOSING'],
					max_repeats_per_shot_type: 2,
					max_high_social_risk_ratio: 0.15,
					min_distinct_shot_types: 4,
					max_similar_intent_clusters: 2,
				}),
				specsJson: JSON.stringify(specPool),
			},
			async (inputs) => {
				const result = await openaiService.createResponse(PROMPT_JOBS.CRITIC, inputs);

				if (result.status !== 'completed' || !result.output_text) {
					throw new Error(result.error?.message || 'Critic execution failed');
				}

				const parsed = parseFlowCriticResponse(result.output_text);
				if (!parsed.success) {
					throw new Error('Critic response validation failed');
				}

				return parsed.data;
			},
		);
	}

	private async executeRewriteStepWithExecutor(
		pipelineRun: EventPromptPipelineRun,
		eventContext: any,
		qualityGate: any,
		specPool: any,
		criticResult: any,
	) {
		const missionsToRewrite = criticResult.missions.filter(
			(m: any) => m.decision === 'REWRITE' || m.decision === 'DROP',
		);

		if (missionsToRewrite.length === 0) {
			logger.info('No missions to rewrite, skipping rewrite step', {
				pipelineRunId: pipelineRun.id,
			});
			return { success: true, data: { rewrites: [] } };
		}

		try {
			const rewritePromises = missionsToRewrite.map(async (mission: any) => {
				const originalSpec = specPool.missions.find((s: any) => s.specId === mission.specId);
				if (!originalSpec) {
					logger.warn('Original spec not found for rewrite', { specId: mission.specId });
					return null;
				}

				const stepResult = await pipelineStepExecutor.executeStep(
					pipelineRun,
					{
						stepKey: 'REWRITE',
						model: 'gpt-5-mini',
						retryAttempts: PIPELINE_RETRY_CONFIG.REWRITE.attempts,
						retryDelayMs: PIPELINE_RETRY_CONFIG.REWRITE.delayMs,
					},
					{
						contextJson: JSON.stringify(eventContext),
						qualityGateJson: JSON.stringify(qualityGate),
						keepPhase: 'false',
						originalSpecJson: JSON.stringify(originalSpec),
						reasonCodesJson: JSON.stringify(mission.reasonCodes),
						patchHintsJson: JSON.stringify(mission.patchHints),
					},
					async (inputs) => {
						const result = await openaiService.createResponse(PROMPT_JOBS.REWRITE, inputs);

						if (result.status !== 'completed' || !result.output_text) {
							throw new Error(result.error?.message || 'Rewrite execution failed');
						}

						const parsed = parseFlowRewriteResponse(result.output_text);
						if (!parsed.success) {
							throw new Error('Rewrite response validation failed');
						}

						return { ...parsed.data, originalSpecId: mission.specId };
					},
				);

				return stepResult;
			});

			const rewriteResults = await Promise.all(rewritePromises);
			const successfulRewrites = rewriteResults.filter((r) => r?.success).map((r) => r!.data);

			logger.info('Rewrite step completed', {
				pipelineRunId: pipelineRun.id,
				totalMissions: missionsToRewrite.length,
				successfulRewrites: successfulRewrites.length,
			});

			return {
				success: true,
				data: {
					rewrites: successfulRewrites,
				},
			};
		} catch (error: any) {
			logger.error('Rewrite step failed', {
				pipelineRunId: pipelineRun.id,
				error: error.message,
			});
			return {
				success: false,
				error: error.message || 'Rewrite step execution failed',
				data: { rewrites: [] },
			};
		}
	}

	private async executeDistributionStepWithExecutor(
		pipelineRun: EventPromptPipelineRun,
		budgetProposal: any,
		criticResult: any,
	) {
		return pipelineStepExecutor.executeStep(
			pipelineRun,
			{
				stepKey: 'DISTRIBUTION',
				model: 'deterministic',
				retryAttempts: PIPELINE_RETRY_CONFIG.DISTRIBUTION.attempts,
				retryDelayMs: PIPELINE_RETRY_CONFIG.DISTRIBUTION.delayMs,
			},
			{
				eventId: pipelineRun.eventId,
				budgetProposalJson: JSON.stringify(budgetProposal),
				criticResultsJson: JSON.stringify(criticResult),
			},
			async (inputs) => {
				const eventId = inputs.eventId as string;
				const budget = JSON.parse(inputs.budgetProposalJson as string);
				const critic = JSON.parse(inputs.criticResultsJson as string);

				const instancesCreated = await distributionService.distributePromptInstances({
					eventId,
					budgetProposal: budget,
					criticResults: critic,
				});

				return {
					instancesCreated,
					eventId,
				};
			},
		);
	}

	private async executeRenderLocalesStepWithExecutor(pipelineRun: EventPromptPipelineRun) {
		return pipelineStepExecutor.executeStep(
			pipelineRun,
			{
				stepKey: 'RENDER_LOCALES',
				model: 'gpt-5-mini',
				retryAttempts: PIPELINE_RETRY_CONFIG.RENDER_LOCALES.attempts,
				retryDelayMs: PIPELINE_RETRY_CONFIG.RENDER_LOCALES.delayMs,
			},
			{
				eventId: pipelineRun.eventId,
			},
			async (inputs) => {
				const eventId = inputs.eventId as string;

				const renderResult = await localeRenderingService.renderLocalesForEvent(eventId);

				if (!renderResult.success) {
					throw new Error(renderResult.error || 'Locale rendering failed');
				}

				return {
					eventId,
					totalInstances: renderResult.totalInstances,
					renderedCount: renderResult.renderedCount,
				};
			},
		);
	}
}

export const photoPromptsService = new PhotoPromptsService();
