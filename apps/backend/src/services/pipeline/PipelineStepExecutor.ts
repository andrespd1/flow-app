import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { createHash } from 'node:crypto';
import { EventPromptPipelineRun, EventPromptPipelineStep, PromptPipelineStepStatus } from '@prisma/client';

export interface StepConfig {
	stepKey: string;
	model?: string;
	retryAttempts?: number;
	retryDelayMs?: number;
}

export interface StepExecutionResult<T = any> {
	success: boolean;
	data: T | null;
	error?: string;
	reused?: boolean;
}

export class PipelineStepExecutor {
	private async sleep(ms: number): Promise<void> {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}

	private computeInputHash(input: Record<string, any>): string {
		const sortedKeys = Object.keys(input).sort((a, b) => a.localeCompare(b));
		const normalized = sortedKeys.reduce(
			(acc, key) => {
				acc[key] = input[key];
				return acc;
			},
			{} as Record<string, any>,
		);
		const inputString = JSON.stringify(normalized);
		return createHash('sha256').update(inputString).digest('hex');
	}

	private async findReusableStep(
		eventId: string,
		stepKey: string,
		inputHash: string,
	): Promise<EventPromptPipelineStep | null> {
		const step = await prisma.eventPromptPipelineStep.findFirst({
			where: {
				stepKey,
				inputHash,
				status: PromptPipelineStepStatus.SUCCEEDED,
				run: {
					eventId,
					status: 'SUCCEEDED',
				},
			},
			orderBy: {
				createdAtUtc: 'desc',
			},
		});

		return step;
	}

	async executeStep<T>(
		pipelineRun: EventPromptPipelineRun,
		config: StepConfig,
		inputs: Record<string, any>,
		executor: (inputs: Record<string, any>) => Promise<T>,
		options: { allowReuse?: boolean } = {},
	): Promise<StepExecutionResult<T>> {
		const { stepKey, model, retryAttempts = 1, retryDelayMs = 0 } = config;
		const { allowReuse = true } = options;

		const inputHash = this.computeInputHash(inputs);

		if (allowReuse) {
			const reusableStep = await this.findReusableStep(pipelineRun.eventId, stepKey, inputHash);

			if (reusableStep?.outputJson) {
				logger.info('Reusing cached step result', {
					pipelineRunId: pipelineRun.id,
					stepKey,
					cachedStepId: reusableStep.id,
					inputHash: inputHash.substring(0, 16),
				});

				await prisma.eventPromptPipelineStep.create({
					data: {
						pipelineRunId: pipelineRun.id,
						stepKey,
						status: PromptPipelineStepStatus.SUCCEEDED,
						model,
						inputHash,
						inputJson: inputs,
						outputJson: reusableStep.outputJson,
						startedAtUtc: new Date(),
						completedAtUtc: new Date(),
					},
				});

				return {
					success: true,
					data: reusableStep.outputJson as T,
					reused: true,
				};
			}
		}

		let step = await prisma.eventPromptPipelineStep.findUnique({
			where: {
				pipelineRunId_stepKey: {
					pipelineRunId: pipelineRun.id,
					stepKey,
				},
			},
		});

		if (!step) {
			try {
				step = await prisma.eventPromptPipelineStep.create({
					data: {
						pipelineRunId: pipelineRun.id,
						stepKey,
						status: PromptPipelineStepStatus.PENDING,
						model,
						inputHash,
					},
				});
			} catch (error: any) {
				if (error.code === 'P2002') {
					step = await prisma.eventPromptPipelineStep.findUniqueOrThrow({
						where: {
							pipelineRunId_stepKey: {
								pipelineRunId: pipelineRun.id,
								stepKey,
							},
						},
					});
				} else {
					throw error;
				}
			}
		}

		let lastError: string | undefined = undefined;

		for (let attempt = 1; attempt <= retryAttempts; attempt++) {
			logger.info('Executing step', {
				pipelineRunId: pipelineRun.id,
				stepKey,
				attempt,
				maxAttempts: retryAttempts,
				inputHash: inputHash.substring(0, 16),
			});

			step = await prisma.eventPromptPipelineStep.update({
				where: { id: step.id },
				data: {
					status: PromptPipelineStepStatus.RUNNING,
					inputJson: inputs,
					attemptCount: attempt,
					startedAtUtc: attempt === 1 ? new Date() : step.startedAtUtc,
				},
			});

			const startTime = Date.now();

			try {
				const result = await executor(inputs);
				const durationMs = Date.now() - startTime;

				await prisma.eventPromptPipelineStep.update({
					where: { id: step.id },
					data: {
						status: PromptPipelineStepStatus.SUCCEEDED,
						outputJson: result as any,
						completedAtUtc: new Date(),
						metricsJson: {
							attemptCount: attempt,
							durationMs,
							success: true,
						},
					},
				});

				logger.info('Step execution succeeded', {
					pipelineRunId: pipelineRun.id,
					stepKey,
					attempt,
					durationMs,
				});

				return {
					success: true,
					data: result,
					reused: false,
				};
			} catch (error: any) {
				const durationMs = Date.now() - startTime;
				lastError = error.message;

				logger.warn('Step execution failed', {
					pipelineRunId: pipelineRun.id,
					stepKey,
					attempt,
					error: error.message,
					willRetry: attempt < retryAttempts,
				});

				if (attempt === retryAttempts) {
					await prisma.eventPromptPipelineStep.update({
						where: { id: step.id },
						data: {
							status: PromptPipelineStepStatus.FAILED,
							error: lastError ?? undefined,
							completedAtUtc: new Date(),
							metricsJson: {
								attemptCount: attempt,
								durationMs,
								success: false,
							},
						},
					});

					return {
						success: false,
						data: null,
						error: lastError,
						reused: false,
					};
				}

				if (retryDelayMs > 0) {
					await this.sleep(retryDelayMs);
				}
			}
		}

		return {
			success: false,
			data: null,
			error: lastError || 'Unknown error',
			reused: false,
		};
	}
}

export const pipelineStepExecutor = new PipelineStepExecutor();
