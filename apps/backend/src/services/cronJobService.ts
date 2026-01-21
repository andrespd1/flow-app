import * as cron from 'node-cron';
import { DateTime } from 'luxon';
import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { photoPromptsService } from './photoPromptsService';
import { pushNotificationService } from './pushNotificationService';
import { notificationSettingsService } from './notificationSettingsService';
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

		// Pipeline retry job - runs every minute to retry failed pipelines
		const pipelineRetryJob = cron.schedule(
			'* * * * *',
			async () => {
				await this.runPipelineRetryJob();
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
		this.jobs.set('pipeline-retry', pipelineRetryJob);

		logger.info('Notification sender cron job initialized');
		logger.info('Event completion cron job initialized');
		logger.info('Token cleanup cron job initialized (daily at 2:00 AM UTC)');
		logger.info('Event activation cron job initialized');
		logger.info('Pipeline retry cron job initialized');
	}

	private async findEventsToComplete() {
		const utcNow = DateTime.utc();

		const eventsToComplete = await prisma.event.findMany({
			where: {
				status: 'ACTIVE',
				deletedAtUtc: null,
				endDateUtc: {
					lt: utcNow.toJSDate(),
				},
			},
			select: {
				id: true,
				title: true,
				endDateUtc: true,
			},
		});

		for (const event of eventsToComplete) {
			logger.info('Event qualifies for completion', {
				eventId: event.id,
				title: event.title,
				endDateUtc: event.endDateUtc.toISOString(),
				utcNow: utcNow.toISO(),
			});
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

	async triggerPipelineRetry() {
		logger.info('Manually triggering pipeline retry job');
		await this.runPipelineRetryJob();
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
			let pipelineStartedCount = 0;
			let errorCount = 0;

			for (const event of eventsNeedingActivation) {
				try {
					// Step 1: Start pipeline if not already running
					if (!event.activePipelineRun) {
						await this.startPipelineForEvent(event);
						pipelineStartedCount++;
						logger.info(`Started pipeline for event: ${event.id}`);
					}

					// Step 2: If pipeline succeeded, activate event
					if (event.activePipelineRun?.status === 'SUCCEEDED') {
						await this.activateEvent(event);
						activatedCount++;
						logger.info(`Successfully activated event: ${event.id} - ${event.title}`);
					} else {
						logger.info('Event pipeline not ready for activation yet', {
							eventId: event.id,
							pipelineStatus: event.activePipelineRun?.status || 'PENDING',
						});
					}
				} catch (error: any) {
					errorCount++;
					logger.error('Error in event activation sequence', {
						eventId: event.id,
						error: error.message,
					});
				}
			}

			logger.info('Event activation job completed', {
				totalEvents: eventsNeedingActivation.length,
				pipelineStartedCount,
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

		// Get UPCOMING events at or past their start time
		const candidateEvents = await prisma.event.findMany({
			where: {
				status: EventStatus.UPCOMING,
				deletedAtUtc: null,
				startDateUtc: {
					lte: utcNow.toJSDate(),
				},
			},
			include: {
				activePipelineRun: true,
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

		const eventsNeedingActivation = [];

		for (const event of candidateEvents) {
			logger.info('Event qualifies for activation', {
				eventId: event.id,
				title: event.title,
				startDateUtc: event.startDateUtc.toISOString(),
				utcNow: utcNow.toISO(),
				hasPipeline: !!event.activePipelineRunId,
				pipelineStatus: event.activePipelineRun?.status || 'NO_RUN',
			});

			eventsNeedingActivation.push({
				id: event.id,
				title: event.title,
				startDateUtc: event.startDateUtc,
				timezone: event.timezone,
				activePipelineRun: event.activePipelineRun,
				locationPlace: event.locationPlace,
				participantsCount: event.invitations.length,
			});
		}

		return eventsNeedingActivation;
	}

	private async startPipelineForEvent(event: any) {
		logger.info(`Starting pipeline for event: ${event.id} - ${event.title}`, {
			participantsCount: event.participantsCount,
			startDateUtc: event.startDateUtc,
		});

		try {
			// Fetch the full event object for pipeline
			const fullEvent = await prisma.event.findUnique({
				where: { id: event.id },
			});

			if (!fullEvent) {
				throw new Error(`Event not found: ${event.id}`);
			}

			await photoPromptsService.startPhotoPromptGenerationPipeline(
				fullEvent,
				event.locationPlace,
				event.participantsCount,
				PIPELINE_TRIGGER_SOURCES.CRON,
			);

			logger.info(`Pipeline started successfully for event: ${event.id}`);
		} catch (error: any) {
			logger.error('Error starting pipeline for event', {
				eventId: event.id,
				error: error.message,
			});
			throw error;
		}
	}

	private async activateEvent(event: any) {
		logger.info(`Activating event: ${event.id} - ${event.title}`, {
			timezone: event.timezone,
			startDateUtc: event.startDateUtc,
		});

		try {
			await prisma.event.update({
				where: { id: event.id },
				data: {
					status: EventStatus.ACTIVE,
					promptsGenerated: true,
				},
			});

			logger.info(`Successfully activated event: ${event.id}`);
		} catch (error: any) {
			logger.error('Error in activateEvent', {
				eventId: event.id,
				error: error.message,
			});
			throw error;
		}
	}

	private async runPipelineRetryJob() {
		logger.debug('Starting pipeline retry job');

		try {
			const eventsNeedingRetry = await this.findEventsNeedingPipelineRetry();

			if (eventsNeedingRetry.length === 0) {
				logger.debug('No events found needing pipeline retry');
				return;
			}

			logger.info(`Found ${eventsNeedingRetry.length} events needing pipeline retry`);

			let retriedCount = 0;
			let errorCount = 0;

			for (const event of eventsNeedingRetry) {
				try {
					await this.retryPipelineForEvent(event);
					retriedCount++;
					logger.info(`Successfully retried pipeline for event: ${event.id}`);
				} catch (error: any) {
					errorCount++;
					logger.error('Error retrying pipeline for event', {
						eventId: event.id,
						error: error.message,
					});
				}
			}

			logger.info('Pipeline retry job completed', {
				totalEvents: eventsNeedingRetry.length,
				retriedCount,
				errorCount,
			});
		} catch (error: any) {
			logger.error('Error in pipeline retry job', {
				error: error.message,
			});
		}
	}

	private async findEventsNeedingPipelineRetry() {
		// Find ACTIVE events with failed pipelines and no prompts generated
		const candidateEvents = await prisma.event.findMany({
			where: {
				status: EventStatus.ACTIVE,
				deletedAtUtc: null,
				promptsGenerated: false,
				activePipelineRunId: { not: null },
			},
			include: {
				activePipelineRun: true,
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

		const eventsNeedingRetry = [];

		for (const event of candidateEvents) {
			// Only retry if pipeline failed and hasn't exceeded max attempts
			if (event.activePipelineRun?.status === 'FAILED') {
				const attemptCount = event.activePipelineRun.attemptCount || 0;
				const maxAttempts = 3;

				if (attemptCount < maxAttempts) {
					logger.info('Event qualifies for pipeline retry', {
						eventId: event.id,
						title: event.title,
						attemptCount,
						maxAttempts,
					});

					eventsNeedingRetry.push({
						id: event.id,
						title: event.title,
						activePipelineRun: event.activePipelineRun,
						locationPlace: event.locationPlace,
						participantsCount: event.invitations.length,
					});
				} else {
					logger.warn('Event exceeded max pipeline retry attempts', {
						eventId: event.id,
						attemptCount,
						maxAttempts,
					});
				}
			}
		}

		return eventsNeedingRetry;
	}

	private async retryPipelineForEvent(event: any) {
		logger.info(`Retrying pipeline for event: ${event.id} - ${event.title}`, {
			previousAttempts: event.activePipelineRun.attemptCount,
		});

		try {
			// Fetch the full event object for pipeline
			const fullEvent = await prisma.event.findUnique({
				where: { id: event.id },
			});

			if (!fullEvent) {
				throw new Error(`Event not found: ${event.id}`);
			}

			// Update the pipeline run attempt count
			await prisma.eventPromptPipelineRun.update({
				where: { id: event.activePipelineRun.id },
				data: {
					attemptCount: { increment: 1 },
					status: 'PENDING',
				},
			});

			// Start a new pipeline run
			await photoPromptsService.startPhotoPromptGenerationPipeline(
				fullEvent,
				event.locationPlace,
				event.participantsCount,
				PIPELINE_TRIGGER_SOURCES.RETRY,
			);

			logger.info(`Pipeline retry started successfully for event: ${event.id}`);
		} catch (error: any) {
			logger.error('Error retrying pipeline for event', {
				eventId: event.id,
				error: error.message,
			});
			throw error;
		}
	}

}

export const cronJobService = new CronJobService();
