import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { Event, PhotoPromptSpec, PromptPhase } from '@prisma/client';
import { createHash } from 'node:crypto';
import type { BudgetProposalResponse, FlowCriticResponse } from '@src/schemas/openai.schema';

interface PhaseTimeWindow {
	start: Date;
	end: Date;
}

interface SpecAssignment {
	spec: PhotoPromptSpec;
	userId: string;
	phase: PromptPhase;
	scheduledAtUtc: Date;
}

interface DistributionInput {
	eventId: string;
	budgetProposal: BudgetProposalResponse;
	criticResults: FlowCriticResponse;
}

export class DistributionService {
	/**
	 * Main distribution algorithm: Creates PhotoPromptInstance rows from PhotoPromptSpec rows
	 * Deterministic: Same event/specs/users/budget always produces same instances
	 */
	async distributePromptInstances(input: DistributionInput): Promise<number> {
		const { eventId, budgetProposal, criticResults } = input;

		logger.info('Starting prompt instance distribution', {
			eventId,
			totalMissionsTarget: budgetProposal.totalMissionsTarget,
			missionsPerUserTarget: budgetProposal.missionsPerUserTarget,
			maxMissionsPerDay: budgetProposal.maxMissionsPerDay,
		});

		// Step 1: Load event and participants
		const event = await this.loadEventData(eventId);
		const eligibleUserIds = await this.getEligibleParticipants(eventId);

		if (eligibleUserIds.length === 0) {
			logger.warn('No eligible participants for distribution', { eventId });
			return 0;
		}

		// Step 2: Cleanup old instances for this planVersion
		await this.cleanupOldInstances(eventId, event.promptPlanVersion);

		// Step 3: Load and sample specs
		const specs = await this.loadAndSampleSpecs(eventId, budgetProposal.totalMissionsTarget, criticResults);

		if (specs.length === 0) {
			logger.warn('No specs available for distribution', { eventId });
			return 0;
		}

		// Step 4: Group specs by phase
		const specsByPhase = this.groupSpecsByPhase(specs);

		// Step 5: Calculate phase time boundaries
		const phaseBoundaries = this.calculatePhaseBoundaries(event, budgetProposal);

		// Step 6: Assign users (seeded round-robin per phase)
		const assignments = this.assignUsersToSpecs(specsByPhase, eligibleUserIds, eventId);

		// Step 7: Schedule within phases (equal intervals)
		this.scheduleAssignments(assignments, phaseBoundaries);

		// Step 8: Enforce maxMissionsPerDay per user
		const validAssignments = this.enforceMaxMissionsPerDay(
			assignments,
			budgetProposal.maxMissionsPerDay,
			event,
		);

		// Step 9: Create PhotoPromptInstance rows
		const createdCount = await this.createPromptInstances(validAssignments, event);

		logger.info('Prompt instance distribution completed', {
			eventId,
			totalSpecs: specs.length,
			validAssignments: validAssignments.length,
			droppedAssignments: assignments.length - validAssignments.length,
			createdInstances: createdCount,
		});

		return createdCount;
	}

	/**
	 * Load event with necessary data
	 */
	private async loadEventData(eventId: string): Promise<Event> {
		const event = await prisma.event.findUnique({
			where: { id: eventId },
		});

		if (!event) {
			throw new Error(`Event not found: ${eventId}`);
		}

		return event;
	}

	/**
	 * Get eligible participants (HOST + ACCEPTED invitations)
	 */
	private async getEligibleParticipants(eventId: string): Promise<string[]> {
		const event = await prisma.event.findUnique({
			where: { id: eventId },
			include: {
				invitations: {
					where: {
						status: { in: ['ACCEPTED', 'HOST'] },
					},
					select: {
						invitedUserId: true,
					},
				},
			},
		});

		if (!event) {
			throw new Error(`Event not found: ${eventId}`);
		}

		// Include creator + invited users
		const userIds = new Set<string>();
		userIds.add(event.creatorId);

		for (const invitation of event.invitations) {
			userIds.add(invitation.invitedUserId);
		}

		const sortedUserIds = Array.from(userIds).sort((a, b) => a.localeCompare(b));

		logger.info('Loaded eligible participants', {
			eventId,
			participantCount: sortedUserIds.length,
		});

		return sortedUserIds;
	}

	/**
	 * Delete old instances for this event + planVersion
	 */
	private async cleanupOldInstances(eventId: string, planVersion: number): Promise<void> {
		const result = await prisma.photoPromptInstance.deleteMany({
			where: {
				eventId,
				planVersion,
			},
		});

		logger.info('Cleaned up old instances', {
			eventId,
			planVersion,
			deletedCount: result.count,
		});
	}

	/**
	 * Load specs and sample to match totalMissionsTarget
	 * Prioritizes specs with higher critic scores
	 */
	private async loadAndSampleSpecs(
		eventId: string,
		totalMissionsTarget: number,
		criticResults: FlowCriticResponse,
	): Promise<PhotoPromptSpec[]> {
		const specs = await prisma.photoPromptSpec.findMany({
			where: { eventId },
			orderBy: { specId: 'asc' }, // Deterministic ordering
		});

		logger.info('Loaded specs for distribution', {
			eventId,
			totalSpecs: specs.length,
			totalMissionsTarget,
		});

		if (specs.length <= totalMissionsTarget) {
			return specs;
		}

		// Sample deterministically based on critic scores
		const scoredSpecs = specs.map((spec) => {
			const criticDecision = criticResults.missions.find((m) => m.specId === spec.specId);

			// Calculate composite score (higher is better)
			const compositeScore = criticDecision
				? criticDecision.feasibilityScore +
					criticDecision.contextAlignmentScore +
					criticDecision.noveltyScore +
					criticDecision.dualCameraScore -
					criticDecision.riskScore // Subtract risk
				: 0;

			return {
				spec,
				score: compositeScore,
			};
		});

		// Sort by score desc, then by specId for deterministic tiebreaking
		scoredSpecs.sort((a, b) => {
			if (b.score !== a.score) {
				return b.score - a.score;
			}
			return a.spec.specId.localeCompare(b.spec.specId);
		});

		const sampled = scoredSpecs.slice(0, totalMissionsTarget).map((s) => s.spec);

		logger.info('Sampled specs to match target', {
			eventId,
			originalCount: specs.length,
			sampledCount: sampled.length,
			droppedCount: specs.length - sampled.length,
		});

		return sampled;
	}

	/**
	 * Group specs by phase
	 */
	private groupSpecsByPhase(specs: PhotoPromptSpec[]): Record<PromptPhase, PhotoPromptSpec[]> {
		const grouped: Record<PromptPhase, PhotoPromptSpec[]> = {
			ARRIVAL: [],
			WARMUP: [],
			PEAK: [],
			CLOSING: [],
			ANY: [],
		};

		for (const spec of specs) {
			grouped[spec.phase].push(spec);
		}

		logger.debug('Grouped specs by phase', {
			ARRIVAL: grouped.ARRIVAL.length,
			WARMUP: grouped.WARMUP.length,
			PEAK: grouped.PEAK.length,
			CLOSING: grouped.CLOSING.length,
			ANY: grouped.ANY.length,
		});

		return grouped;
	}

	/**
	 * Calculate phase time boundaries based on budget phaseDistribution
	 */
	private calculatePhaseBoundaries(
		event: Event,
		budgetProposal: BudgetProposalResponse,
	): Record<PromptPhase, PhaseTimeWindow> {
		const eventDurationMs = event.endDateUtc.getTime() - event.startDateUtc.getTime();
		const startMs = event.startDateUtc.getTime();

		// Cumulative percentages
		const arrivalEnd = startMs + eventDurationMs * budgetProposal.phaseDistribution.arrival;
		const warmupEnd = arrivalEnd + eventDurationMs * budgetProposal.phaseDistribution.warmup;
		const peakEnd = warmupEnd + eventDurationMs * budgetProposal.phaseDistribution.peak;

		const boundaries = {
			ARRIVAL: {
				start: new Date(startMs),
				end: new Date(arrivalEnd),
			},
			WARMUP: {
				start: new Date(arrivalEnd),
				end: new Date(warmupEnd),
			},
			PEAK: {
				start: new Date(warmupEnd),
				end: new Date(peakEnd),
			},
			CLOSING: {
				start: new Date(peakEnd),
				end: event.endDateUtc,
			},
			ANY: {
				start: event.startDateUtc,
				end: event.endDateUtc,
			},
		};

		logger.debug('Calculated phase boundaries', {
			eventId: event.id,
			ARRIVAL: `${boundaries.ARRIVAL.start.toISOString()} - ${boundaries.ARRIVAL.end.toISOString()}`,
			WARMUP: `${boundaries.WARMUP.start.toISOString()} - ${boundaries.WARMUP.end.toISOString()}`,
			PEAK: `${boundaries.PEAK.start.toISOString()} - ${boundaries.PEAK.end.toISOString()}`,
			CLOSING: `${boundaries.CLOSING.start.toISOString()} - ${boundaries.CLOSING.end.toISOString()}`,
		});

		return boundaries;
	}

	/**
	 * Assign users to specs using seeded round-robin per phase
	 */
	private assignUsersToSpecs(
		specsByPhase: Record<PromptPhase, PhotoPromptSpec[]>,
		eligibleUserIds: string[],
		eventId: string,
	): SpecAssignment[] {
		const assignments: SpecAssignment[] = [];

		const phases: PromptPhase[] = ['ARRIVAL', 'WARMUP', 'PEAK', 'CLOSING', 'ANY'];

		for (const phase of phases) {
			const phaseSpecs = specsByPhase[phase];
			if (phaseSpecs.length === 0) continue;

			// Create deterministic seed per phase
			const phaseSeed = this.createSeed(eventId, phase);
			const shuffledUsers = this.seededShuffle([...eligibleUserIds], phaseSeed);

			phaseSpecs.forEach((spec, index) => {
				const userId = shuffledUsers[index % shuffledUsers.length];
				assignments.push({
					spec,
					userId,
					phase,
					scheduledAtUtc: new Date(0), // Will be set in scheduleAssignments
				});
			});

			logger.debug(`Assigned users for phase ${phase}`, {
				specCount: phaseSpecs.length,
				userCount: shuffledUsers.length,
			});
		}

		return assignments;
	}

	/**
	 * Schedule assignments within phase boundaries using equal intervals
	 */
	private scheduleAssignments(
		assignments: SpecAssignment[],
		phaseBoundaries: Record<PromptPhase, PhaseTimeWindow>,
	): void {
		const phases: PromptPhase[] = ['ARRIVAL', 'WARMUP', 'PEAK', 'CLOSING', 'ANY'];

		for (const phase of phases) {
			const phaseAssignments = assignments.filter((a) => a.phase === phase);
			if (phaseAssignments.length === 0) continue;

			const { start, end } = phaseBoundaries[phase];
			const phaseDurationMs = end.getTime() - start.getTime();

			if (phaseDurationMs <= 0) {
				logger.warn(`Phase ${phase} has zero or negative duration, skipping scheduling`, {
					phase,
					start: start.toISOString(),
					end: end.toISOString(),
				});
				continue;
			}

			// Distribute evenly within phase
			// interval = total time / (count + 1) to avoid scheduling exactly at boundaries
			const interval = phaseDurationMs / (phaseAssignments.length + 1);

			phaseAssignments.forEach((assignment, index) => {
				assignment.scheduledAtUtc = new Date(start.getTime() + interval * (index + 1));
			});

			logger.debug(`Scheduled assignments for phase ${phase}`, {
				count: phaseAssignments.length,
				intervalMinutes: Math.round(interval / 60000),
			});
		}
	}

	/**
	 * Enforce maxMissionsPerDay per user
	 * Returns valid assignments, dropping excess ones
	 */
	private enforceMaxMissionsPerDay(
		assignments: SpecAssignment[],
		maxMissionsPerDay: number,
		event: Event,
	): SpecAssignment[] {
		// Sort assignments by scheduled time
		const sortedAssignments = [...assignments].sort(
			(a, b) => a.scheduledAtUtc.getTime() - b.scheduledAtUtc.getTime(),
		);

		const validAssignments: SpecAssignment[] = [];
		const dailyCounts = new Map<string, Map<string, number>>(); // userId -> dateKey -> count

		for (const assignment of sortedAssignments) {
			// Convert to event timezone to get correct date
			const scheduledDateUtc = assignment.scheduledAtUtc;
			const dateKey = this.getDateKey(scheduledDateUtc, event.timezone);

			// Get or create user's daily counts map
			let userDailyCounts = dailyCounts.get(assignment.userId);
			if (!userDailyCounts) {
				userDailyCounts = new Map<string, number>();
				dailyCounts.set(assignment.userId, userDailyCounts);
			}

			const currentCount = userDailyCounts.get(dateKey) || 0;

			if (currentCount < maxMissionsPerDay) {
				// Accept assignment
				validAssignments.push(assignment);
				userDailyCounts.set(dateKey, currentCount + 1);
			} else {
				// Drop assignment - exceeds daily cap
				logger.debug('Dropping assignment due to daily cap', {
					userId: assignment.userId,
					dateKey,
					currentCount,
					maxMissionsPerDay,
					specId: assignment.spec.specId,
				});
			}
		}

		const droppedCount = assignments.length - validAssignments.length;
		if (droppedCount > 0) {
			logger.warn('Dropped assignments due to maxMissionsPerDay constraint', {
				totalAssignments: assignments.length,
				validAssignments: validAssignments.length,
				droppedCount,
				maxMissionsPerDay,
			});
		}

		return validAssignments;
	}

	/**
	 * Create PhotoPromptInstance rows in database
	 */
	private async createPromptInstances(assignments: SpecAssignment[], event: Event): Promise<number> {
		if (assignments.length === 0) {
			return 0;
		}

		await prisma.photoPromptInstance.createMany({
			data: assignments.map((a) => ({
				eventId: event.id,
				specId: a.spec.id,
				userId: a.userId,
				scheduledAtUtc: a.scheduledAtUtc,
				timezone: event.timezone,
				status: 'PENDING',
				planVersion: event.promptPlanVersion,
				isShared: false,
				sharedWith: [],
			})),
		});

		logger.info('Created PhotoPromptInstance rows', {
			eventId: event.id,
			count: assignments.length,
			planVersion: event.promptPlanVersion,
		});

		return assignments.length;
	}

	/**
	 * Get date key in event timezone (YYYY-MM-DD format)
	 */
	private getDateKey(date: Date, timezone: string): string {
		// Use Luxon to convert to event timezone
		const DateTime = require('luxon').DateTime;
		const dt = DateTime.fromJSDate(date, { zone: 'UTC' }).setZone(timezone);
		return dt.toFormat('yyyy-MM-dd');
	}

	/**
	 * Create deterministic seed from eventId and phase
	 */
	private createSeed(eventId: string, phase: string): number {
		const hash = createHash('sha256').update(`${eventId}-${phase}`).digest('hex');
		// Take first 8 hex chars and convert to number
		return Number.parseInt(hash.substring(0, 8), 16);
	}

	/**
	 * Seeded shuffle (Fisher-Yates with deterministic seed)
	 */
	private seededShuffle<T>(array: T[], seed: number): T[] {
		const shuffled = [...array];
		let random = this.seededRandom(seed);

		for (let i = shuffled.length - 1; i > 0; i--) {
			const j = Math.floor(random() * (i + 1));
			[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
		}

		return shuffled;
	}

	/**
	 * Seeded random number generator (simple LCG)
	 */
	private seededRandom(seed: number): () => number {
		let state = seed;
		return function () {
			state = (state * 1103515245 + 12345) & 0x7fffffff;
			return state / 0x7fffffff;
		};
	}
}

export const distributionService = new DistributionService();
