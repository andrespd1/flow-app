import * as cron from 'node-cron';
import { DateTime } from 'luxon';
import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { photoPromptsService } from './photoPromptsService';
import { pushNotificationService } from './pushNotificationService';
import { notificationSettingsService } from './notificationSettingsService';
import { localeRenderingService } from './LocaleRenderingService';
import { cleanupExpiredBlacklistedTokens, getBlacklistedTokenStats } from '@utilities';
import { EventStatus, NotificationType, InvitationStatus } from '@flow/shared/enums';
import { PIPELINE_TRIGGER_SOURCES } from '@constants/pipeline';

export class CronJobService {
	private readonly jobs: Map<string, cron.ScheduledTask> = new Map();

	async initializeCronJobs() {
		logger.info('Initializing cron jobs');

		// Notification sender job - runs every minute
		const notificationSenderJob = cron.schedule(
			'* * * * *',
			async () => {
				await this.runNotificationSenderJob();
			},
			{
				scheduled: true,
				timezone: 'UTC',
			},
		);

		// Event completion job - runs every minute
		const eventCompletionJob = cron.schedule(
			'* * * * *',
			async () => {
				await this.runEventCompletionJob();
			},
			{
				scheduled: true,
				timezone: 'UTC',
			},
		);

		// Token cleanup job - runs daily at 2:00 AM UTC
		const tokenCleanupJob = cron.schedule(
			'0 2 * * *',
			async () => {
				await this.runTokenCleanupJob();
			},
			{
				scheduled: true,
				timezone: 'UTC',
			},
		);

		// Event activation job - runs every minute
		const eventActivationJob = cron.schedule(
			'* * * * *',
			async () => {
				await this.runEventActivationJob();
			},
			{
				scheduled: true,
				timezone: 'UTC',
			},
		);

		// Pipeline starter job - runs every minute
		const pipelineStarterJob = cron.schedule(
			'* * * * *',
			async () => {
				await this.runPhotoPromptPipelineStartJob();
			},
			{
				scheduled: true,
				timezone: 'UTC',
			},
		);

		this.jobs.set('notification-sender', notificationSenderJob);
		this.jobs.set('event-completion', eventCompletionJob);
		this.jobs.set('token-cleanup', tokenCleanupJob);
		this.jobs.set('event-activation', eventActivationJob);
		this.jobs.set('pipeline-starter', pipelineStarterJob);

		logger.info('Notification sender cron job initialized');
		logger.info('Event completion cron job initialized');
		logger.info('Token cleanup cron job initialized (daily at 2:00 AM UTC)');
		logger.info('Event activation cron job initialized');
		logger.info('Pipeline starter cron job initialized');
	}

	private async runPhotoPromptGenerationJob() {
		logger.debug('Starting photo prompt generation job');

		try {
			const eventsNeedingPrompts = await this.findEventsNeedingPrompts();

			if (eventsNeedingPrompts.length === 0) {
				logger.debug('No events found needing photo prompts');
				return;
			}

			logger.info(`Found ${eventsNeedingPrompts.length} events needing photo prompts`);

			let processedCount = 0;
			let errorCount = 0;

			for (const event of eventsNeedingPrompts) {
				try {
					await this.processEventPrompts(event);
					processedCount++;
					logger.info(`Successfully processed prompts for event: ${event.id}`);
				} catch (error: any) {
					errorCount++;
					logger.error('Error processing event prompts', {
						eventId: event.id,
						error: error.message,
					});
				}
			}

			logger.info('Photo prompt generation job completed', {
				totalEvents: eventsNeedingPrompts.length,
				processedCount,
				errorCount,
			});
		} catch (error: any) {
			logger.error('Error in photo prompt generation job', {
				error: error.message,
			});
		}
	}

	private async findEventsNeedingPrompts() {
		const utcNow = DateTime.utc();

		// Get all events that haven't had prompts generated yet
		const candidateEvents = await prisma.event.findMany({
			where: {
				promptsGenerated: false,
				deletedAtUtc: null,
				status: EventStatus.UPCOMING,
			},
			select: {
				id: true,
				title: true,
				startDateUtc: true,
				timezone: true,
				creatorId: true,
			},
		});

		const eventsNeedingPrompts = [];

		for (const event of candidateEvents) {
			// Convert event start time to the appropriate timezone, then to UTC for comparison
			let eventStartTimeUTC: DateTime;

			if (event.timezone) {
				// Interpret the startDateUtc in the event's timezone, then convert to UTC
				eventStartTimeUTC = DateTime.fromJSDate(event.startDateUtc, {
					zone: event.timezone,
				}).toUTC();
			} else {
				// Fallback: treat as UTC if no timezone specified
				eventStartTimeUTC = DateTime.fromJSDate(event.startDateUtc, { zone: 'UTC' });
				logger.debug('Event has no timezone specified, treating as UTC', {
					eventId: event.id,
					startDateUtc: event.startDateUtc.toISOString(),
				});
			}

			if (utcNow >= eventStartTimeUTC) {
				logger.info('Event qualifies for prompt generation and activation', {
					eventId: event.id,
					title: event.title,
					timezone: event.timezone,
					eventStartTimeUTC: eventStartTimeUTC.toISO(),
					utcNow: utcNow.toISO(),
				});

				eventsNeedingPrompts.push({
					id: event.id,
					title: event.title,
					startDateUtc: event.startDateUtc,
					timezone: event.timezone,
					creatorId: event.creatorId,
				});
			}
		}

		return eventsNeedingPrompts;
	}

	private async processEventPrompts(event: any) {
		logger.info(`Processing photo prompts for event: ${event.id} - ${event.title}`, {
			timezone: event.timezone,
			startDateUtc: event.startDateUtc,
		});

		try {
			// Step 1: Generate and distribute prompts
			const result = await photoPromptsService.generateAndDistributePhotoPrompts(event.id);

			if (!result.success) {
				throw new Error(`Failed to generate and distribute prompts: ${result.error}`);
			}

			logger.info(`Generated and distributed prompts for event: ${event.id}`, {
				createdPromptsCount: result.createdPromptsCount,
				createdNotificationsCount: result.createdNotificationsCount,
			});

			// Step 2: Update event status to ACTIVE and mark prompts as generated
			await prisma.event.update({
				where: { id: event.id },
				data: {
					status: 'ACTIVE',
					promptsGenerated: true,
				},
			});

			logger.info(`Successfully activated event and generated prompts: ${event.id}`);
		} catch (error: any) {
			logger.error('Error in processEventPrompts', {
				eventId: event.id,
				error: error.message,
			});
			throw error;
		}
	}

	private async findEventsToComplete() {
		const utcNow = DateTime.utc();

		// Get all ACTIVE events that haven't been deleted
		const candidateEvents = await prisma.event.findMany({
			where: {
				status: 'ACTIVE',
				deletedAtUtc: null,
			},
			select: {
				id: true,
				title: true,
				endDateUtc: true,
				timezone: true,
			},
		});

		const eventsToComplete = [];

		for (const event of candidateEvents) {
			// Convert event end time to UTC for comparison
			let eventEndTimeUTC: DateTime;

			if (event.timezone) {
				// Interpret the endDateUtc in the event's timezone, then convert to UTC
				eventEndTimeUTC = DateTime.fromJSDate(event.endDateUtc, {
					zone: event.timezone,
				}).toUTC();
			} else {
				// Fallback: treat as UTC if no timezone specified
				eventEndTimeUTC = DateTime.fromJSDate(event.endDateUtc, { zone: 'UTC' });
				logger.debug('Event has no timezone specified, treating as UTC', {
					eventId: event.id,
					endDateUtc: event.endDateUtc.toISOString(),
				});
			}

			// Check if the current time (UTC) has passed the event end time (in UTC)
			if (utcNow > eventEndTimeUTC) {
				logger.info('Event qualifies for completion', {
					eventId: event.id,
					title: event.title,
					timezone: event.timezone,
					eventEndTimeUTC: eventEndTimeUTC.toISO(),
					utcNow: utcNow.toISO(),
				});

				eventsToComplete.push({
					id: event.id,
					title: event.title,
					endDateUtc: event.endDateUtc,
					timezone: event.timezone,
				});
			}
		}

		return eventsToComplete;
	}

	private async runEventCompletionJob() {
		logger.debug('Starting event completion job');

		try {
			const eventsToComplete = await this.findEventsToComplete();

			if (eventsToComplete.length === 0) {
				logger.debug('No events found needing completion');
				return;
			}

			logger.info(`Found ${eventsToComplete.length} events needing completion`);

			let completedCount = 0;
			let errorCount = 0;

			for (const event of eventsToComplete) {
				try {
					await prisma.event.update({
						where: { id: event.id },
						data: {
							status: 'COMPLETED',
						},
					});

					completedCount++;
					logger.info(`Successfully completed event: ${event.id} - ${event.title}`);
				} catch (error: any) {
					errorCount++;
					logger.error('Error completing event', {
						eventId: event.id,
						error: error.message,
					});
				}
			}

			logger.info('Event completion job completed', {
				totalEvents: eventsToComplete.length,
				completedCount,
				errorCount,
			});
		} catch (error: any) {
			logger.error('Error in event completion job', {
				error: error.message,
			});
		}
	}

	private async runTokenCleanupJob() {
		logger.info('Starting token cleanup job');

		try {
			// Get stats before cleanup for comparison
			const statsBefore = await getBlacklistedTokenStats();

			if (statsBefore.success) {
				logger.info('Blacklisted token stats before cleanup', {
					total: statsBefore.total,
					expired: statsBefore.expired,
					active: statsBefore.active,
					oldestExpiry: statsBefore.oldestExpiry,
				});
			}

			// Perform the cleanup
			const cleanupResult = await cleanupExpiredBlacklistedTokens();

			if (cleanupResult.success) {
				logger.info('Token cleanup job completed successfully', {
					deletedCount: cleanupResult.deletedCount,
				});

				// Get stats after cleanup if we deleted some tokens
				if (cleanupResult.deletedCount > 0) {
					const statsAfter = await getBlacklistedTokenStats();

					if (statsAfter.success) {
						logger.info('Blacklisted token stats after cleanup', {
							total: statsAfter.total,
							expired: statsAfter.expired,
							active: statsAfter.active,
							oldestExpiry: statsAfter.oldestExpiry,
						});
					}
				} else {
					logger.debug('No expired tokens to clean up');
				}
			} else {
				logger.error('Token cleanup job failed', {
					error: cleanupResult.error,
				});
			}
		} catch (error: any) {
			logger.error('Error in token cleanup job', {
				error: error.message,
			});
		}
	}

	stopAllJobs() {
		logger.info('Stopping all cron jobs');
		for (const [name, job] of this.jobs.entries()) {
			job.stop();
			logger.info(`Stopped cron job: ${name}`);
		}
		this.jobs.clear();
	}

	getJobStatus() {
		const status: Record<string, boolean> = {};
		for (const [name] of this.jobs.entries()) {
			// Check if job is active by checking if it's in the jobs map
			status[name] = this.jobs.has(name);
		}
		return status;
	}

	private async runNotificationSenderJob() {
		logger.debug('Starting notification sender job');

		try {
			// Get notifications that should be sent now
			const now = DateTime.utc().toJSDate();
			const notificationsToSend = await prisma.notification.findMany({
				where: {
					scheduledForUtc: {
						lte: now,
					},
					sentAtUtc: null,
				},
				include: {
					user: {
						select: {
							id: true,
							deletedAtUtc: true,
						},
					},
				},
			});

			if (notificationsToSend.length === 0) {
				logger.debug('No scheduled notifications to send');
				return;
			}

			// Filter notifications based on user settings
			const filteredNotifications = [];
			let filteredCount = 0;

			for (const notification of notificationsToSend) {
				// Skip notifications for deleted users
				if (notification.user.deletedAtUtc) {
					filteredCount++;
					continue;
				}

				// Check if notification type is enabled for this user
				const isEnabled = await notificationSettingsService.isNotificationEnabled(
					notification.userId,
					notification.type as NotificationType,
				);

				if (isEnabled) {
					filteredNotifications.push(notification);
				} else {
					filteredCount++;
					logger.debug('Notification filtered due to user settings', {
						notificationId: notification.id,
						userId: notification.userId,
						type: notification.type,
					});

					// Mark filtered notifications as sent to prevent retry
					await prisma.notification.update({
						where: { id: notification.id },
						data: { sentAtUtc: now },
					});
				}
			}

			if (filteredCount > 0) {
				logger.info('Filtered notifications based on user settings', {
					totalNotifications: notificationsToSend.length,
					filteredCount,
					remainingToSend: filteredNotifications.length,
				});
			}

			if (filteredNotifications.length === 0) {
				logger.debug('No notifications remaining to send after filtering');
				return;
			}

			// Send the filtered notifications using the existing service
			const result = await pushNotificationService.sendScheduledNotifications();

			logger.info('Notification sender job completed', {
				totalNotifications: result.totalNotifications,
				successCount: result.successCount,
				errorCount: result.errorCount,
				filteredBySettings: filteredCount,
			});

			if (result.errors.length > 0) {
				logger.warn('Some notifications failed to send', {
					errors: result.errors,
				});
			}
		} catch (error: any) {
			logger.error('Error in notification sender job', {
				error: error.message,
			});
		}
	}

	// Methods to manually trigger jobs for testing
	async triggerPhotoPromptGeneration() {
		logger.info('Manually triggering photo prompt generation job');
		await this.runPhotoPromptGenerationJob();
	}

	async triggerNotificationSender() {
		logger.info('Manually triggering notification sender job');
		await this.runNotificationSenderJob();
	}

	async triggerTokenCleanup() {
		logger.info('Manually triggering token cleanup job');
		await this.runTokenCleanupJob();
	}

	async triggerEventCompletion() {
		logger.info('Manually triggering event completion job');
		await this.runEventCompletionJob();
	}

	async triggerEventActivation() {
		logger.info('Manually triggering event activation job');
		await this.runEventActivationJob();
	}

	private async runEventActivationJob() {
		logger.debug('Starting event activation job');

		try {
			const eventsNeedingActivation = await this.findEventsNeedingActivation();

			if (eventsNeedingActivation.length === 0) {
				logger.debug('No events found needing activation');
				return;
			}

			logger.info(`Found ${eventsNeedingActivation.length} events needing activation`);

			let activatedCount = 0;
			let errorCount = 0;

			for (const event of eventsNeedingActivation) {
				try {
					await this.activateEventWithLocaleRendering(event);
					activatedCount++;
					logger.info(`Successfully activated event: ${event.id} - ${event.title}`);
				} catch (error: any) {
					errorCount++;
					logger.error('Error activating event', {
						eventId: event.id,
						error: error.message,
					});
				}
			}

			logger.info('Event activation job completed', {
				totalEvents: eventsNeedingActivation.length,
				activatedCount,
				errorCount,
			});
		} catch (error: any) {
			logger.error('Error in event activation job', {
				error: error.message,
			});
		}
	}

	private async findEventsNeedingActivation() {
		const utcNow = DateTime.utc();

		// Get UPCOMING events that have completed pipeline
		const candidateEvents = await prisma.event.findMany({
			where: {
				status: EventStatus.UPCOMING,
				deletedAtUtc: null,
				activePipelineRunId: { not: null },
			},
			include: {
				activePipelineRun: true,
			},
		});

		const eventsNeedingActivation = [];

		for (const event of candidateEvents) {
			// Only activate if pipeline succeeded
			if (!event.activePipelineRun?.status || event.activePipelineRun.status !== 'SUCCEEDED') {
				logger.debug('Event pipeline not completed, skipping', {
					eventId: event.id,
					pipelineStatus: event.activePipelineRun?.status || 'NO_RUN',
				});
				continue;
			}

			// Convert event start time to UTC for comparison
			let eventStartTimeUTC: DateTime;

			if (event.timezone) {
				eventStartTimeUTC = DateTime.fromJSDate(event.startDateUtc, {
					zone: event.timezone,
				}).toUTC();
			} else {
				eventStartTimeUTC = DateTime.fromJSDate(event.startDateUtc, { zone: 'UTC' });
				logger.debug('Event has no timezone specified, treating as UTC', {
					eventId: event.id,
					startDateUtc: event.startDateUtc.toISOString(),
				});
			}

			if (utcNow >= eventStartTimeUTC) {
				logger.info('Event qualifies for activation', {
					eventId: event.id,
					title: event.title,
					timezone: event.timezone,
					eventStartTimeUTC: eventStartTimeUTC.toISO(),
					utcNow: utcNow.toISO(),
					pipelineRunId: event.activePipelineRun.id,
				});

				eventsNeedingActivation.push({
					id: event.id,
					title: event.title,
					startDateUtc: event.startDateUtc,
					timezone: event.timezone,
				});
			}
		}

		return eventsNeedingActivation;
	}

	private async activateEventWithLocaleRendering(event: any) {
		logger.info(`Activating event with locale rendering: ${event.id} - ${event.title}`, {
			timezone: event.timezone,
			startDateUtc: event.startDateUtc,
		});

		try {
			// Step 1: Render locales for all PhotoPromptInstances
			const renderResult = await localeRenderingService.renderLocalesForEvent(event.id);

			if (!renderResult.success) {
				throw new Error(`Locale rendering failed: ${renderResult.error}`);
			}

			logger.info('Locale rendering completed for event', {
				eventId: event.id,
				totalInstances: renderResult.totalInstances,
				renderedCount: renderResult.renderedCount,
			});

			// Step 2: Update event status to ACTIVE
			await prisma.event.update({
				where: { id: event.id },
				data: {
					status: EventStatus.ACTIVE,
					promptsGenerated: true,
				},
			});

			logger.info(`Successfully activated event: ${event.id}`);
		} catch (error: any) {
			logger.error('Error in activateEventWithLocaleRendering', {
				eventId: event.id,
				error: error.message,
			});
			throw error;
		}
	}

	private async runPhotoPromptPipelineStartJob() {
		logger.debug('Starting photo prompt pipeline start job');

		try {
			const nowUtc = DateTime.utc();
			const windowEnd = nowUtc.plus({ minutes: 30 });

			// Query candidate events
			const candidateEvents = await prisma.event.findMany({
				where: {
					status: EventStatus.UPCOMING,
					deletedAtUtc: null,
					activePipelineRunId: null,
					startDateUtc: {
						gte: nowUtc.toJSDate(),
						lte: windowEnd.toJSDate(),
					},
				},
				include: {
					locationPlace: true,
					invitations: {
						where: {
							status: {
								in: [InvitationStatus.ACCEPTED, InvitationStatus.HOST],
							},
							revokedAtUtc: null,
						},
					},
				},
			});

			if (candidateEvents.length === 0) {
				logger.debug('No events found needing pipeline start');
				return;
			}

			logger.info(`Found ${candidateEvents.length} events needing pipeline start`);

			let processedCount = 0;
			let errorCount = 0;

			for (const event of candidateEvents) {
				try {
					const participantsCount = event.invitations.length;

					logger.info('Starting pipeline for event', {
						eventId: event.id,
						title: event.title,
						startDateUtc: event.startDateUtc.toISOString(),
						participantsCount,
					});

					await photoPromptsService.startPhotoPromptGenerationPipeline(
						event,
						event.locationPlace,
						participantsCount,
						PIPELINE_TRIGGER_SOURCES.CRON,
					);

					processedCount++;
					logger.info(`Successfully started pipeline for event: ${event.id}`);
				} catch (error: any) {
					errorCount++;
					logger.error('Error starting pipeline for event', {
						eventId: event.id,
						error: error.message,
					});
				}
			}

			logger.info('Photo prompt pipeline start job completed', {
				totalEvents: candidateEvents.length,
				processedCount,
				errorCount,
			});
		} catch (error: any) {
			logger.error('Error in photo prompt pipeline start job', {
				error: error.message,
			});
		}
	}
}

export const cronJobService = new CronJobService();
