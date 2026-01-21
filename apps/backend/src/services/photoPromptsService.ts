import logger from '@config/logger';
import { createInTimezone } from '@utilities';
import { prisma } from '@config/db-client';
import { openaiService, PROMPT_JOBS } from './openaiService';
import {
	Event,
	EventPromptPipelineRun,
	LocationPlace,
	PromptPipelineRunStatus,
	PromptPipelineStepStatus,
} from '@prisma/client';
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
