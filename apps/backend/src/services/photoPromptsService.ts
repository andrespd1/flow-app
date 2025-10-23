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
} from '@app-types/promptDistribution';
import { openaiService } from './openaiService';
import { Locale } from '@flow/shared/enums';
import { Prisma } from '@prisma/client';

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
							status: 'ACCEPTED',
						},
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
			const startDate = createInTimezone(event.startDate.toISOString(), event.timezone);
			const endDate = createInTimezone(event.endDate.toISOString(), event.timezone);
			const durationHours = Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60));

			// Get participant count
			const participantCount = event.invitations.length + 1;

			// Step 1: Distribution (skip if already completed)
			let distributionData: PhotoPromptDistributionResponse;
			if (state.status === 'DISTRIBUTION_PENDING') {
				logger.info('Executing distribution step', { eventId });

				distributionData = await this.executeDistributionStep(eventId, {
					title: event.title,
					eventType: event.eventType,
					participantCount,
					startDate: event.startDate,
					endDate: event.endDate,
					duration: durationHours,
					description: event.description,
				});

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
					totalPrompts: distributionData.totalPrompts,
				});
			} else {
				logger.info('Distribution already completed, reusing cached response', {
					eventId,
				});
				distributionData = state.distributionResponse as any as PhotoPromptDistributionResponse;
			}

			// Step 2: Generation (skip if already completed)
			let generationData: PhotoPromptGenerationResponse;
			if (state.status === 'DISTRIBUTION_COMPLETE') {
				logger.info('Executing generation step', { eventId });

				const assignmentsJson = JSON.stringify(distributionData.assignments);

				generationData = await this.executeGenerationStep(
					eventId,
					{
						title: event.title,
						eventType: event.eventType,
						duration: durationHours,
						participantCount,
						locationName: event.locationPlace.displayName,
						assignmentsJson,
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
					promptsCount: generationData.prompts.length,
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
					generationData.prompts,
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
	 * Execute Step 1: Distribution
	 */
	private async executeDistributionStep(
		eventId: string,
		variables: {
			title: string;
			eventType: string;
			participantCount: number;
			startDate: Date;
			endDate: Date;
			duration: number;
			description?: string | null;
		},
	): Promise<PhotoPromptDistributionResponse> {
		try {
			const result = await openaiService.photoPromptDistribution({
				title: variables.title,
				eventType: variables.eventType,
				participantCount: variables.participantCount,
				startDate: variables.startDate,
				endDate: variables.endDate,
				duration: variables.duration,
				description: variables.description ?? undefined,
			});

			// Validate response
			if (!result.assignments || result.assignments.length === 0) {
				throw new Error('Invalid distribution response - no assignments');
			}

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
			duration: number;
			participantCount: number;
			locationName: string;
			assignmentsJson: string;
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
				description: variables.description ?? undefined,
			});

			// Validate response
			if (!result.prompts || result.prompts.length === 0) {
				throw new Error('Invalid generation response - no prompts');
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
	 * Save prompts and notifications to database
	 */
	private async savePromptsAndNotifications(
		prompts: GeneratedPhotoPrompt[],
		eventId: string,
		eventTitle: string,
		timezone: string,
		userMapping: Map<string, { id: string; name: string }>,
		tx: Prisma.TransactionClient,
	): Promise<{ createdPrompts: number; createdNotifications: number }> {
		let createdPromptsCount = 0;
		let createdNotificationsCount = 0;

		for (const promptData of prompts) {
			// Resolve user IDs from placeholders
			const userIds = this.resolveUserIdsFromPlaceholders(promptData.assignedTo, userMapping);

			if (userIds.length === 0) {
				logger.warn('No users resolved for prompt', {
					perspective: promptData.perspective,
					placeholders: promptData.assignedTo,
				});
				continue;
			}

			// Replace placeholders in prompt text
			const finalPromptText = this.replacePlaceholders(promptData.prompt, userMapping);

			// Determine if shared (multiple users assigned)
			const isShared = userIds.length > 1;

			// Save prompt for each assigned user
			for (const userId of userIds) {
				try {
					const scheduledAt = new Date(promptData.timestamp);

					// Convert to UTC for notification scheduling
					const scheduledForUtc = DateTime.fromJSDate(scheduledAt, { zone: timezone }).toUTC().toJSDate();

					// Determine sharedWith (all other users except current)
					const sharedWith = isShared ? userIds.filter((id) => id !== userId) : [];

					const savedPrompt = await tx.photoPrompt.create({
						data: {
							eventId,
							userId,
							perspective: promptData.perspective,
							description: finalPromptText,
							scheduledAt,
							timezone,
							isShared,
							sharedWith,
							isDualCamera: true,
						},
					});

					createdPromptsCount++;

					await tx.notification.create({
						data: {
							userId,
							eventId,
							type: 'PHOTO_PROMPT',
							title: `📸 Photo Prompt for ${eventTitle}`,
							body: `Time for a photo: ${finalPromptText}`,
							scheduledForUtc,
							data: {
								promptId: savedPrompt.id,
								perspective: promptData.perspective,
							},
						},
					});

					createdNotificationsCount++;
				} catch (error: any) {
					logger.error('Error saving prompt or creating notification', {
						error: error.message,
						eventId,
						userId,
						perspective: promptData.perspective,
						promptText: promptData.prompt.substring(0, 50),
					});
				}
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
							status: 'ACCEPTED',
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
			const regex = new RegExp(`\\b${placeholder}\\b`, 'g');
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
							status: 'ACCEPTED',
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

			// Get all photo prompts for this user and event
			const photoPrompts = await prisma.photoPrompt.findMany({
				where: {
					eventId,
					userId,
					deletedAtUtc: null,
				},
				orderBy: {
					scheduledAt: 'asc',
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
					scheduledAt: prompt.scheduledAt.toISOString(),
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
}

export const photoPromptsService = new PhotoPromptsService();
