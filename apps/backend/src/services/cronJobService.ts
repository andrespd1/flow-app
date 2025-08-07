import * as cron from 'node-cron';
import { DateTime } from 'luxon';
import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { photoPromptsService } from './photoPromptsService';
import { pushNotificationService } from './pushNotificationService';
import { notificationSettingsService } from './notificationSettingsService';
import { cleanupExpiredBlacklistedTokens, getBlacklistedTokenStats } from '@utilities';
import { NotificationType } from '@flow/shared/enums';

export class CronJobService {
	private readonly jobs: Map<string, cron.ScheduledTask> = new Map();

	async initializeCronJobs() {
		logger.info('Initializing cron jobs');

		// Photo prompt generation job - runs every 2 minutes
		const promptGenerationJob = cron.schedule(
			'*/2 * * * *',
			async () => {
				await this.runPhotoPromptGenerationJob();
			},
			{
				scheduled: true,
				timezone: 'UTC', // Run cron in UTC, we'll handle timezone conversion in the job
			},
		);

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

		this.jobs.set('photo-prompt-generation', promptGenerationJob);
		this.jobs.set('notification-sender', notificationSenderJob);
		this.jobs.set('token-cleanup', tokenCleanupJob);
		
		logger.info('Photo prompt generation cron job initialized');
		logger.info('Notification sender cron job initialized');
		logger.info('Token cleanup cron job initialized (daily at 2:00 AM UTC)');
	}

	private async runPhotoPromptGenerationJob() {
		logger.info('Starting photo prompt generation job');

		try {
			const eventsNeedingPrompts = await this.findEventsNeedingPrompts();

			if (eventsNeedingPrompts.length === 0) {
				logger.debug('No events found needing photo prompts');
				return;
			}

			logger.info(
				`Found ${eventsNeedingPrompts.length} events needing photo prompts`,
			);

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
				status: 'UPCOMING',
			},
			select: {
				id: true,
				title: true,
				startDate: true,
				timezone: true,
				creatorId: true,
			},
		});

		const eventsNeedingPrompts = [];

		for (const event of candidateEvents) {
			// Convert event start time to the appropriate timezone
			let eventStartTime: DateTime;

			if (event.timezone) {
				// Use the event's timezone
				eventStartTime = DateTime.fromJSDate(event.startDate, {
					zone: event.timezone,
				});
			} else {
				// Fallback: treat as UTC if no timezone specified
				eventStartTime = DateTime.fromJSDate(event.startDate, { zone: 'UTC' });
				logger.debug('Event has no timezone specified, treating as UTC', {
					eventId: event.id,
					startDate: event.startDate.toISOString(),
				});
			}

			// Check if we're in the window: 3-7 minutes before event start
			// This means we should generate prompts if current time is between:
			// - 7 minutes before event start (earliest)
			// - 3 minutes before event start (latest)
			const earliestGenerationTime = eventStartTime.minus({ minutes: 7 });
			const latestGenerationTime = eventStartTime.minus({ minutes: 3 });

			// Convert to UTC for comparison
			const earliestUTC = earliestGenerationTime.toUTC();
			const latestUTC = latestGenerationTime.toUTC();

			if (utcNow >= earliestUTC && utcNow <= latestUTC) {
				logger.info('Event qualifies for prompt generation', {
					eventId: event.id,
					title: event.title,
					timezone: event.timezone,
					eventStartTime: eventStartTime.toISO(),
					utcNow: utcNow.toISO(),
					earliestGeneration: earliestUTC.toISO(),
					latestGeneration: latestUTC.toISO(),
				});

				eventsNeedingPrompts.push({
					id: event.id,
					title: event.title,
					startDate: event.startDate,
					timezone: event.timezone,
					creatorId: event.creatorId,
				});
			}
		}

		return eventsNeedingPrompts;
	}

	private async processEventPrompts(event: any) {
		logger.info(
			`Processing photo prompts for event: ${event.id} - ${event.title}`,
			{
				timezone: event.timezone,
				startDate: event.startDate,
			},
		);

		try {
			// Step 1: Generate photo prompts
			const generateResult = await photoPromptsService.generatePhotoPrompts(
				event.id,
			);

			if (!generateResult.success) {
				throw new Error(`Failed to generate prompts: ${generateResult.error}`);
			}

			logger.info(
				`Generated ${
					generateResult.perspectives?.length ?? 0
				} perspectives for event: ${event.id}`,
			);

			// Step 2: Distribute prompts to participants
			const distributeResult =
				await photoPromptsService.distributePromptsToParticipants(
					generateResult.perspectives!,
					event.id,
				);

			if (!distributeResult.success) {
				throw new Error(
					`Failed to distribute prompts: ${distributeResult.error}`,
				);
			}

			logger.info(
				`Distributed prompts to participants for event: ${event.id}`,
				{
					createdPromptsCount: distributeResult.createdPromptsCount,
					createdNotificationsCount: distributeResult.createdNotificationsCount,
				},
			);

			// Step 3: Mark event as having prompts generated
			await prisma.event.update({
				where: { id: event.id },
				data: { promptsGenerated: true },
			});

			logger.info(`Marked event as prompts generated: ${event.id}`);
		} catch (error: any) {
			logger.error('Error in processEventPrompts', {
				eventId: event.id,
				error: error.message,
			});
			throw error; // Re-throw to be caught by the caller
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
		this.jobs.forEach((job, name) => {
			job.stop();
			logger.info(`Stopped cron job: ${name}`);
		});
		this.jobs.clear();
	}

	getJobStatus() {
		const status: Record<string, boolean> = {};
		this.jobs.forEach((job, name) => {
			// Check if job is active by checking if it's in the jobs map
			status[name] = this.jobs.has(name);
		});
		return status;
	}

	private async runNotificationSenderJob() {
		logger.info('Starting notification sender job');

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
}

export const cronJobService = new CronJobService();
