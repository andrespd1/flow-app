import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { openaiService } from './openaiService';
import { parseFlowRenderLocalesResponse } from '@src/schemas/openai.schema';
import type { PhotoPromptSpec } from '@prisma/client';

interface RenderResult {
	success: boolean;
	totalInstances: number;
	renderedCount: number;
	error?: string;
}

interface SpecLocaleKey {
	specId: string;
	locale: string;
}

export class LocaleRenderingService {
	/**
	 * Main method: Render locales for all PhotoPromptInstances in an event
	 * Renders all specs in all participant locales (creator + accepted/host invitations)
	 */
	async renderLocalesForEvent(eventId: string): Promise<RenderResult> {
		try {
			logger.info('Starting locale rendering for event', { eventId });

			// Step 1: Get all participant locales for this event
			const participantLocales = await this.getParticipantLocales(eventId);

			if (participantLocales.size === 0) {
				logger.warn('No participant locales found for event', { eventId });
				return {
					success: true,
					totalInstances: 0,
					renderedCount: 0,
				};
			}

			logger.info('Loaded participant locales', {
				eventId,
				locales: Array.from(participantLocales),
			});

			// Step 2: Get all PhotoPromptInstances for this event
			const instances = await prisma.photoPromptInstance.findMany({
				where: {
					eventId,
					deletedAtUtc: null,
				},
				include: {
					spec: true,
				},
			});

			if (instances.length === 0) {
				logger.warn('No PhotoPromptInstances found for event', { eventId });
				return {
					success: true,
					totalInstances: 0,
					renderedCount: 0,
				};
			}

			logger.info('Loaded PhotoPromptInstances', {
				eventId,
				totalInstances: instances.length,
			});

			// Step 3: Analyze render needs with participant locales
			const renderNeeds = this.analyzeRenderNeeds(instances, participantLocales);

			logger.info('Analyzed render needs', {
				eventId,
				uniqueSpecs: renderNeeds.uniqueSpecs.size,
				uniqueLocales: renderNeeds.uniqueLocales.size,
				specLocalePairs: renderNeeds.specLocalePairs.length,
			});

			// Step 4: Check which renders already exist (idempotency)
			const existingRenders = await this.getExistingRenders(renderNeeds.specLocalePairs);

			const neededRenders = renderNeeds.specLocalePairs.filter(
				(pair) => !existingRenders.has(`${pair.specId}-${pair.locale}`),
			);

			if (neededRenders.length === 0) {
				logger.info('All renders already exist, skipping rendering', {
					eventId,
					totalPairs: renderNeeds.specLocalePairs.length,
				});
				return {
					success: true,
					totalInstances: instances.length,
					renderedCount: 0,
				};
			}

			logger.info('Renders needed', {
				eventId,
				totalNeeded: neededRenders.length,
				alreadyExists: existingRenders.size,
			});

			// Step 5: Group by locale and render (batch by locale)
			const renderedCount = await this.executeRendersByLocale(eventId, neededRenders, renderNeeds.specMap);

			logger.info('Locale rendering completed successfully', {
				eventId,
				totalInstances: instances.length,
				renderedCount,
			});

			return {
				success: true,
				totalInstances: instances.length,
				renderedCount,
			};
		} catch (error: any) {
			logger.error('Locale rendering failed', {
				eventId,
				error: error.message,
				stack: error.stack,
			});

			return {
				success: false,
				totalInstances: 0,
				renderedCount: 0,
				error: error.message,
			};
		}
	}

	/**
	 * Get all participant locales for an event
	 * Includes creator and users with ACCEPTED or HOST invitation status
	 */
	private async getParticipantLocales(eventId: string): Promise<Set<string>> {
		const event = await prisma.event.findUnique({
			where: { id: eventId },
			include: {
				creator: {
					select: { language: true },
				},
				invitations: {
					where: {
						status: { in: ['ACCEPTED', 'HOST'] },
					},
					include: {
						invitedUser: {
							select: { language: true },
						},
					},
				},
			},
		});

		if (!event) {
			return new Set(['en']);
		}

		const locales = new Set<string>();

		locales.add(this.getUserLocale(event.creator.language));

		for (const invitation of event.invitations) {
			if (invitation.invitedUser) {
				locales.add(this.getUserLocale(invitation.invitedUser.language));
			}
		}

		return locales.size > 0 ? locales : new Set(['en']);
	}

	/**
	 * Analyze what renders are needed based on instances and participant locales
	 * Creates cartesian product of all unique specs × all participant locales
	 */
	private analyzeRenderNeeds(
		instances: any[],
		participantLocales: Set<string>,
	): {
		specLocalePairs: SpecLocaleKey[];
		uniqueSpecs: Set<string>;
		uniqueLocales: Set<string>;
		specMap: Map<string, PhotoPromptSpec>;
	} {
		const specLocalePairs: SpecLocaleKey[] = [];
		const uniqueSpecs = new Set<string>();
		const specMap = new Map<string, PhotoPromptSpec>();

		for (const instance of instances) {
			const specId = instance.spec.id;
			if (!uniqueSpecs.has(specId)) {
				uniqueSpecs.add(specId);
				specMap.set(specId, instance.spec);
			}
		}

		for (const specId of uniqueSpecs) {
			for (const locale of participantLocales) {
				specLocalePairs.push({ specId, locale });
			}
		}

		return {
			specLocalePairs,
			uniqueSpecs,
			uniqueLocales: participantLocales,
			specMap,
		};
	}

	/**
	 * Get existing renders from database
	 */
	private async getExistingRenders(pairs: SpecLocaleKey[]): Promise<Set<string>> {
		if (pairs.length === 0) {
			return new Set();
		}

		const existingRenders = await prisma.photoPromptRender.findMany({
			where: {
				OR: pairs.map((pair) => ({
					specId: pair.specId,
					locale: pair.locale,
					renderVersion: 1,
				})),
			},
			select: {
				specId: true,
				locale: true,
			},
		});

		const existingSet = new Set<string>();
		for (const render of existingRenders) {
			existingSet.add(`${render.specId}-${render.locale}`);
		}

		return existingSet;
	}

	/**
	 * Execute RENDER_LOCALES calls grouped by locale
	 * All-or-nothing: wrapped in transaction
	 */
	private async executeRendersByLocale(
		eventId: string,
		neededRenders: SpecLocaleKey[],
		specMap: Map<string, PhotoPromptSpec>,
	): Promise<number> {
		// Group by locale
		const rendersByLocale = new Map<string, string[]>();

		for (const { specId, locale } of neededRenders) {
			if (!rendersByLocale.has(locale)) {
				rendersByLocale.set(locale, []);
			}
			rendersByLocale.get(locale)!.push(specId);
		}

		let totalRendered = 0;

		// Process each locale
		for (const [locale, specIds] of rendersByLocale.entries()) {
			logger.info('Rendering locale batch', {
				eventId,
				locale,
				specsCount: specIds.length,
			});

			// Get specs for this locale
			const specs = specIds.map((id) => specMap.get(id)!).filter(Boolean);

			if (specs.length === 0) {
				logger.warn('No specs found for locale', { eventId, locale });
				continue;
			}

			// Call RENDER_LOCALES
			const rendered = await this.callRenderLocalesWithRetry(eventId, locale, specs);

			// Save to database (transaction for all-or-nothing)
			await this.saveRenders(rendered, specs);

			totalRendered += rendered.length;

			logger.info('Locale batch rendered successfully', {
				eventId,
				locale,
				renderedCount: rendered.length,
			});
		}

		return totalRendered;
	}

	/**
	 * Call RENDER_LOCALES with retry logic
	 */
	private async callRenderLocalesWithRetry(
		eventId: string,
		locale: string,
		specs: PhotoPromptSpec[],
		maxAttempts: number = 3,
	): Promise<any[]> {
		let lastError: Error | null = null;

		for (let attempt = 1; attempt <= maxAttempts; attempt++) {
			try {
				logger.debug('Calling RENDER_LOCALES', {
					eventId,
					locale,
					specsCount: specs.length,
					attempt,
				});

				const specsJson = JSON.stringify(
					specs.map((spec) => {
						const specJsonData = spec.specJson as any;
						return {
							specId: spec.specId,
							phase: spec.phase,
							shotType: spec.shotType,
							socialRisk: spec.socialRisk,
							tags: spec.tags,
							...(typeof specJsonData === 'object' && specJsonData !== null ? specJsonData : {}),
						};
					}),
				);

				const result = await openaiService.renderLocales({
					targetLocale: locale,
					tonePolicy: 'PLAYFUL',
					specsJson,
				});

				if (result.status !== 'completed' || !result.output_text) {
					throw new Error(result.error?.message || 'RENDER_LOCALES execution failed');
				}

				const parsed = parseFlowRenderLocalesResponse(result.output_text);
				if (!parsed.success) {
					throw new Error('RENDER_LOCALES response validation failed');
				}

				logger.info('RENDER_LOCALES completed successfully', {
					eventId,
					locale,
					missionsReturned: parsed.data.missions.length,
				});

				return parsed.data.missions;
			} catch (error: any) {
				lastError = error;
				logger.warn('RENDER_LOCALES attempt failed', {
					eventId,
					locale,
					attempt,
					maxAttempts,
					error: error.message,
				});

				if (attempt < maxAttempts) {
					const delayMs = 1000 * attempt; // Exponential backoff
					await new Promise((resolve) => setTimeout(resolve, delayMs));
				}
			}
		}

		throw new Error(`RENDER_LOCALES failed after ${maxAttempts} attempts: ${lastError?.message}`);
	}

	/**
	 * Save renders to database (transaction)
	 */
	private async saveRenders(renderedMissions: any[], specs: PhotoPromptSpec[]): Promise<void> {
		await prisma.$transaction(async (tx) => {
			for (const mission of renderedMissions) {
				const spec = specs.find((s) => s.specId === mission.specId);

				if (!spec) {
					logger.warn('Spec not found for rendered mission', {
						specId: mission.specId,
					});
					continue;
				}

				await tx.photoPromptRender.create({
					data: {
						specId: spec.id,
						locale: mission.locale,
						title: mission.title,
						body: mission.body,
						description: mission.uiDescription,
						tone: mission.tone,
						renderVersion: 1,
					},
				});
			}

			logger.info('Saved renders to database', {
				count: renderedMissions.length,
			});
		});
	}

	/**
	 * Determine user locale from language preference
	 * Defaults to 'en' if not specified
	 */
	private getUserLocale(userLanguage: string | null): string {
		if (!userLanguage) {
			return 'en';
		}

		const normalized = userLanguage.toLowerCase().trim();

		if (normalized.startsWith('es')) {
			return 'es';
		}

		return 'en';
	}
}

export const localeRenderingService = new LocaleRenderingService();
