import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { EventPromptPipelineRun, PromptPipelineRunStatus } from '@prisma/client';

export interface AcquireLockResult {
	acquired: boolean;
	run: EventPromptPipelineRun | null;
	reason?: 'already_running' | 'resuming' | 'new';
}

export class PipelineConcurrencyGuard {
	async acquireLock(
		eventId: string,
		eventVersion: number,
		planVersion: number,
		runMode: string,
		triggerSource: string,
	): Promise<AcquireLockResult> {
		const existingRun = await prisma.eventPromptPipelineRun.findFirst({
			where: {
				eventId,
				status: {
					in: [PromptPipelineRunStatus.RUNNING, PromptPipelineRunStatus.PENDING],
				},
			},
		});

		if (existingRun) {
			logger.info('Found existing active pipeline run', {
				eventId,
				runId: existingRun.id,
				status: existingRun.status,
			});

			return {
				acquired: false,
				run: existingRun,
				reason: 'already_running',
			};
		}

		const resumableRun = await this.findResumableRun(eventId, eventVersion, planVersion);

		if (resumableRun) {
			logger.info('Resuming existing pipeline run', {
				eventId,
				runId: resumableRun.id,
			});

			const updatedRun = await prisma.$transaction(async (tx) => {
				const run = await tx.eventPromptPipelineRun.update({
					where: { id: resumableRun.id },
					data: {
						status: PromptPipelineRunStatus.RUNNING,
						runMode,
						triggerSource,
						attemptCount: { increment: 1 },
						startedAtUtc: new Date(),
					},
				});

				// Update event to reference this active pipeline run
				await tx.event.update({
					where: { id: eventId },
					data: {
						activePipelineRunId: run.id,
					},
				});

				return run;
			});

			return {
				acquired: true,
				run: updatedRun,
				reason: 'resuming',
			};
		}

		try {
			const newRun = await prisma.$transaction(async (tx) => {
				const run = await tx.eventPromptPipelineRun.create({
					data: {
						eventId,
						eventVersion,
						planVersion,
						status: PromptPipelineRunStatus.RUNNING,
						runMode,
						triggerSource,
						startedAtUtc: new Date(),
					},
				});

				// Update event to reference this active pipeline run
				await tx.event.update({
					where: { id: eventId },
					data: {
						activePipelineRunId: run.id,
					},
				});

				return run;
			});

			logger.info('Created new pipeline run and linked to event', {
				eventId,
				runId: newRun.id,
			});

			return {
				acquired: true,
				run: newRun,
				reason: 'new',
			};
		} catch (error: any) {
			if (error.code === 'P2002') {
				const existingRun = await prisma.eventPromptPipelineRun.findFirstOrThrow({
					where: {
						eventId,
						eventVersion,
						planVersion,
						status: {
							in: [PromptPipelineRunStatus.RUNNING, PromptPipelineRunStatus.PENDING],
						},
					},
				});

				logger.info('Race condition detected, using existing run', {
					eventId,
					runId: existingRun.id,
				});

				return {
					acquired: false,
					run: existingRun,
					reason: 'already_running',
				};
			}

			throw error;
		}
	}

	async releaseLock(pipelineRunId: string, status: PromptPipelineRunStatus): Promise<void> {
		await prisma.eventPromptPipelineRun.update({
			where: { id: pipelineRunId },
			data: {
				status,
				completedAtUtc: new Date(),
			},
		});

		logger.info('Released pipeline lock', {
			pipelineRunId,
			status,
		});
	}

	async findResumableRun(
		eventId: string,
		eventVersion: number,
		planVersion: number,
	): Promise<EventPromptPipelineRun | null> {
		return prisma.eventPromptPipelineRun.findFirst({
			where: {
				eventId,
				eventVersion,
				planVersion,
				status: {
					in: [PromptPipelineRunStatus.FAILED],
				},
			},
			orderBy: {
				createdAtUtc: 'desc',
			},
			include: {
				steps: true,
			},
		});
	}

	async markAsFailed(pipelineRunId: string, errorMessage: string): Promise<void> {
		await prisma.eventPromptPipelineRun.update({
			where: { id: pipelineRunId },
			data: {
				status: PromptPipelineRunStatus.FAILED,
				lastError: errorMessage,
				completedAtUtc: new Date(),
			},
		});

		logger.error('Marked pipeline as failed', {
			pipelineRunId,
			error: errorMessage,
		});
	}
}

export const pipelineConcurrencyGuard = new PipelineConcurrencyGuard();
