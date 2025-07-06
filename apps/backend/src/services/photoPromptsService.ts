import { openai } from '@config/openai';
import logger from '@config/logger';
import yaml from 'js-yaml';
import { objectCamelToSnakeCase, shuffleArray } from '@utilities';
import { prisma } from '@config/db-client';
import { EVENT_ERRORS, OPERATION_ERRORS } from '@constants/messages';
import type {
	GeneratePromptsResponse,
	DistributePromptsResponse,
	GetEventPhotoPromptsResponse,
} from '@flow/shared/responses';
import type { Perspective } from '@flow/shared/entities';
import type {
	EventParticipant,
	PromptDistribution,
} from '@app-types/promptDistribution';

export class PhotoPromptsService {
	private static readonly PROMPT_ID =
		'pmpt_685f7de943cc81968b732795ca0a144c00e0e74c873fb764';

	async generatePhotoPrompts(
		eventId: string,
	): Promise<GeneratePromptsResponse> {
		try {
			// Check if prompts already exist for this event
			const existingPrompts = await prisma.photoPrompt.findFirst({
				where: { eventId },
				select: { id: true },
			});

			if (existingPrompts) {
				logger.warn('Prompts already exist for event', { eventId });
				return {
					success: false,
					error: 'Prompts were already generated for this event',
				};
			}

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
				logger.warn('Prompt generation attempted for non-existent event', { eventId });
				return {
					success: false,
					error: EVENT_ERRORS.NOT_FOUND,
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

			// Get participant count (accepted invitations + creator/host)
			const participantCount = event.invitations.length + 1;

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

			// Replace user placeholders with actual participant names
			const userMapping = await this.getUserPlaceholderMapping(eventId);
			const perspectivesWithReplacedNames = this.replaceUserPlaceholders(
				parsedData.perspectives,
				userMapping,
			);

			logger.info('Replaced user placeholders in prompts', {
				eventId,
				perspectivesCount: perspectivesWithReplacedNames.length,
				userMappingSize: userMapping.size,
			});

			return {
				success: true,
				perspectives: perspectivesWithReplacedNames,
			};
		} catch (error: any) {
			logger.error('Error generating photo prompts', {
				error: error.message,
				promptId: PhotoPromptsService.PROMPT_ID,
				eventId,
			});

			return {
				success: false,
				error: error.message ?? OPERATION_ERRORS.FAILED_TO_CREATE,
			};
		}
	}

	async distributePromptsToParticipants(
		perspectives: Perspective[],
		eventId: string,
	): Promise<DistributePromptsResponse> {
		try {
			logger.info('Starting prompt distribution', {
				eventId,
				perspectivesCount: perspectives.length,
				totalPrompts: perspectives.reduce(
					(acc, p) => acc + p.prompts.length,
					0,
				),
			});

			const participants = await this.getEventParticipants(eventId);
			if (participants.length === 0) {
				return {
					success: false,
					createdPromptsCount: 0,
					createdNotificationsCount: 0,
					error: 'No participants found for event',
				};
			}

			const distributions = this.distributePerspectivesToParticipants(
				perspectives,
				participants,
			);

			const event = await prisma.event.findUnique({
				where: { id: eventId },
				select: {
					title: true,
					startDate: true,
					endDate: true,
				},
			});

			if (!event) {
				logger.warn('Prompt distribution attempted for non-existent event', { eventId });
				return {
					success: false,
					createdPromptsCount: 0,
					createdNotificationsCount: 0,
					error: EVENT_ERRORS.NOT_FOUND,
				};
			}

			const { createdPrompts, createdNotifications } =
				await this.savePromptsAndCreateNotifications(
					distributions,
					eventId,
					event.title,
					event.startDate,
					event.endDate,
				);

			logger.info('Prompt distribution completed successfully', {
				eventId,
				participantsCount: participants.length,
				createdPromptsCount: createdPrompts,
				createdNotificationsCount: createdNotifications,
			});

			return {
				success: true,
				createdPromptsCount: createdPrompts,
				createdNotificationsCount: createdNotifications,
			};
		} catch (error: any) {
			logger.error('Error distributing prompts', {
				error: error.message,
				eventId,
				perspectivesCount: perspectives.length,
			});

			return {
				success: false,
				createdPromptsCount: 0,
				createdNotificationsCount: 0,
				error: error.message ?? 'Failed to distribute prompts',
			};
		}
	}

	private async getEventParticipants(
		eventId: string,
	): Promise<EventParticipant[]> {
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

			participants.push({
				id: event.creator.id,
				name: event.creator.name,
				isCreator: true,
			});

			event.invitations.forEach((invitation) => {
				if (invitation.invitedUser.id !== event.creator.id) {
					participants.push({
						id: invitation.invitedUser.id,
						name: invitation.invitedUser.name,
						isCreator: false,
					});
				}
			});

			logger.info('Retrieved event participants', {
				eventId,
				participantsCount: participants.length,
				creatorId: event.creator.id,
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

	private distributePerspectivesToParticipants(
		perspectives: Perspective[],
		participants: EventParticipant[],
	): PromptDistribution[] {
		const distributions: PromptDistribution[] = [];

		const hostPerspective = perspectives.find(
			(p) => p.name.toUpperCase() === 'HOST',
		);
		const creator = participants.find((p) => p.isCreator);
		const otherParticipants = participants.filter((p) => !p.isCreator);
		const otherPerspectives = perspectives.filter(
			(p) => p.name.toUpperCase() !== 'HOST',
		);

		if (hostPerspective && creator) {
			distributions.push({
				userId: creator.id,
				perspective: hostPerspective.name,
				prompts: hostPerspective.prompts,
			});

			logger.info('Assigned HOST perspective to creator', {
				creatorId: creator.id,
				creatorName: creator.name,
				promptsCount: hostPerspective.prompts.length,
			});
		}

		if (otherParticipants.length > 0 && otherPerspectives.length > 0) {
			const shuffledParticipants = shuffleArray(otherParticipants);

			otherPerspectives.forEach((perspective, perspectiveIndex) => {
				const participantIndex = perspectiveIndex % shuffledParticipants.length;
				const participant = shuffledParticipants[participantIndex];

				distributions.push({
					userId: participant.id,
					perspective: perspective.name,
					prompts: perspective.prompts,
				});

				logger.info('Assigned perspective to participant', {
					participantId: participant.id,
					participantName: participant.name,
					perspective: perspective.name,
					promptsCount: perspective.prompts.length,
				});
			});
		}

		if (
			otherParticipants.length === 0 &&
			otherPerspectives.length > 0 &&
			creator
		) {
			otherPerspectives.forEach((perspective) => {
				distributions.push({
					userId: creator.id,
					perspective: perspective.name,
					prompts: perspective.prompts,
				});

				logger.info(
					'Assigned additional perspective to creator (no other participants)',
					{
						creatorId: creator.id,
						perspective: perspective.name,
						promptsCount: perspective.prompts.length,
					},
				);
			});
		}

		logger.info('Perspective distribution completed', {
			totalDistributions: distributions.length,
			participantsCount: participants.length,
			perspectivesCount: perspectives.length,
		});

		return distributions;
	}

	private async savePromptsAndCreateNotifications(
		distributions: PromptDistribution[],
		eventId: string,
		eventTitle: string,
		eventStartDate: Date,
		eventEndDate: Date | null,
	): Promise<{ createdPrompts: number; createdNotifications: number }> {
		let createdPromptsCount = 0;
		let createdNotificationsCount = 0;

		const eventDuration = eventEndDate
			? eventEndDate.getTime() - eventStartDate.getTime()
			: 3 * 60 * 60 * 1000;

		for (const distribution of distributions) {
			for (let i = 0; i < distribution.prompts.length; i++) {
				const prompt = distribution.prompts[i];

				const scheduledAt = this.calculateScheduledTime(
					prompt.timestamp,
					eventStartDate,
					eventDuration,
					i,
					distribution.prompts.length,
				);

				try {
					const savedPrompt = await prisma.photoPrompt.create({
						data: {
							eventId,
							userId: distribution.userId,
							perspective: distribution.perspective,
							promptText: prompt.prompt,
							scheduledAt,
							isShared: false,
							sharedWith: [],
						},
					});

					createdPromptsCount++;

					await prisma.notification.create({
						data: {
							userId: distribution.userId,
							eventId: eventId,
							type: 'PHOTO_PROMPT',
							title: `📸 Photo Prompt for ${eventTitle}`,
							body: `Time for a photo: ${prompt.prompt}`,
							data: {
								promptId: savedPrompt.id,
								perspective: distribution.perspective,
								scheduledAt: scheduledAt.toISOString(),
							},
						},
					});

					createdNotificationsCount++;
				} catch (error: any) {
					logger.error('Error saving prompt or creating notification', {
						error: error.message,
						eventId,
						userId: distribution.userId,
						perspective: distribution.perspective,
						promptText: prompt.prompt.substring(0, 50),
					});
				}
			}
		}

		return {
			createdPrompts: createdPromptsCount,
			createdNotifications: createdNotificationsCount,
		};
	}

	private async getUserPlaceholderMapping(eventId: string): Promise<Map<string, string>> {
		const participants = await this.getEventParticipants(eventId);
		const mapping = new Map<string, string>();
		
		// Shuffle participants to ensure random assignment
		const shuffledParticipants = shuffleArray([...participants]);
		
		shuffledParticipants.forEach((participant, index) => {
			mapping.set(`user_${index + 1}`, participant.name);
		});
		
		logger.info('Created user placeholder mapping', {
			eventId,
			participantsCount: participants.length,
			mappingSize: mapping.size,
		});
		
		return mapping;
	}

	private replaceUserPlaceholders(perspectives: Perspective[], userMapping: Map<string, string>): Perspective[] {
		return perspectives.map(perspective => ({
			...perspective,
			prompts: perspective.prompts.map(prompt => ({
				...prompt,
				prompt: this.replacePlaceholders(prompt.prompt, userMapping)
			}))
		}));
	}

	private replacePlaceholders(text: string, userMapping: Map<string, string>): string {
		let result = text;
		
		// Replace all user_ placeholders with actual names
		userMapping.forEach((name, placeholder) => {
			const regex = new RegExp(`\\b${placeholder}\\b`, 'g');
			result = result.replace(regex, name);
		});
		
		return result;
	}

	private calculateScheduledTime(
		timestamp: string,
		eventStartDate: Date,
		eventDurationMs: number,
		promptIndex: number,
		totalPrompts: number,
	): Date {
		try {
			const parsedTime = new Date(timestamp);
			if (!isNaN(parsedTime.getTime())) {
				return parsedTime;
			}
		} catch {
			// Continue to relative calculation
		}

		const intervalMs = eventDurationMs / (totalPrompts + 1);
		const promptOffset = (promptIndex + 1) * intervalMs;

		return new Date(eventStartDate.getTime() + promptOffset);
	}

	async getEventPhotoPromptsForUser(
		eventId: string,
		userId: string,
	): Promise<GetEventPhotoPromptsResponse> {
		try {
			logger.info('Getting photo prompts for user', { eventId, userId });

			// Verify user has access to this event (either creator or invited)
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
				logger.warn('Photo prompts requested for non-existent event', { eventId, userId });
				return {
					success: false,
					error: EVENT_ERRORS.NOT_FOUND,
				};
			}

			// Check if user has access (is creator or has accepted invitation)
			const hasAccess = event.creatorId === userId || event.invitations.length > 0;
			if (!hasAccess) {
				logger.warn('User attempted to access photo prompts without permission', { eventId, userId });
				return {
					success: false,
					error: 'Not authorized to view photo prompts for this event',
				};
			}

			// Get all photo prompts for this user and event (excluding deleted ones)
			const photoPrompts = await prisma.photoPrompt.findMany({
				where: {
					eventId,
					userId,
					deletedAt: null,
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
					promptText: prompt.promptText,
					scheduledAt: prompt.scheduledAt.toISOString(),
					isShared: prompt.isShared,
					sharedWith: prompt.sharedWith,
					isDualCamera: prompt.isDualCamera,
					createdAt: prompt.createdAt.toISOString(),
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
