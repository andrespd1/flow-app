import { z } from 'zod';

// ============================================================================
// Quality Gate Schema
// ============================================================================

const QualityGateResponseSchema = z
	.object({
		context_confidence: z.number().int().min(0).max(100),
		mode: z.enum(['NORMAL', 'SAFE_FALLBACK']),
		constraints: z.object({
			forbid_assumptions: z.array(z.string().min(3).max(120)).min(1),
			allow_universal_missions: z.boolean(),
			allowed_families: z.array(z.string().min(2).max(40)).min(0).max(12),
		}),
	})
	.transform((data) => ({
		contextConfidence: data.context_confidence,
		mode: data.mode,
		constraints: {
			forbidAssumptions: data.constraints.forbid_assumptions,
			allowUniversalMissions: data.constraints.allow_universal_missions,
			allowedFamilies: data.constraints.allowed_families,
		},
	}));

export type QualityGateResponse = z.infer<typeof QualityGateResponseSchema>;

export function parseQualityGateResponse(outputText: string) {
	const parsed = JSON.parse(outputText);
	return QualityGateResponseSchema.safeParse(parsed);
}

// ============================================================================
// Budget Proposal Schema
// ============================================================================

const BudgetProposalResponseSchema = z
	.object({
		total_missions_target: z.number().int().min(0),
		missions_per_user_target: z.number().min(0),
		max_missions_per_day: z.number().int().min(0),
		phase_distribution: z.object({
			ARRIVAL: z.number().min(0).max(1),
			WARMUP: z.number().min(0).max(1),
			PEAK: z.number().min(0).max(1),
			CLOSING: z.number().min(0).max(1),
		}),
		scheduling_guidance: z.array(z.string().min(1).max(160)).min(3),
		rationale: z.array(z.string().min(1).max(120)).min(2).max(4),
	})
	.transform((data) => ({
		totalMissionsTarget: data.total_missions_target,
		missionsPerUserTarget: data.missions_per_user_target,
		maxMissionsPerDay: data.max_missions_per_day,
		phaseDistribution: {
			arrival: data.phase_distribution.ARRIVAL,
			warmup: data.phase_distribution.WARMUP,
			peak: data.phase_distribution.PEAK,
			closing: data.phase_distribution.CLOSING,
		},
		schedulingGuidance: data.scheduling_guidance,
		rationale: data.rationale,
	}));

export type BudgetProposalResponse = z.infer<typeof BudgetProposalResponseSchema>;

export function parseBudgetProposalResponse(outputText: string) {
	const parsed = JSON.parse(outputText);
	return BudgetProposalResponseSchema.safeParse(parsed);
}

// ============================================================================
// Spec Pool Schema
// ============================================================================

const MissionSpecSchema = z.object({
	spec_id: z.string().min(3).max(120),
	idempotency_key: z
		.string()
		.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
		.min(8)
		.max(80),
	phase: z.enum(['ARRIVAL', 'WARMUP', 'PEAK', 'CLOSING']),
	intent: z.string().min(6).max(140),
	tone: z.enum(['NONE', 'PLAYFUL', 'CINEMATIC', 'DOCUMENTARY']),
	shot_type: z.enum([
		'GROUP_SELFIE',
		'CANDID',
		'DETAIL',
		'TWO_PERSPECTIVE',
		'REACTION',
		'STORY',
		'LOCATION_ESTABLISHING',
	]),
	trigger: z.string().min(6).max(200),
	fallback: z.string().min(6).max(200),
	dual_camera_instruction: z.string().min(10).max(260),
	social_risk: z.enum(['LOW', 'MED', 'HIGH']),
	accessibility_notes: z.string().min(10).max(260),
	tags: z
		.array(
			z
				.string()
				.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
				.min(2)
				.max(24),
		)
		.min(2)
		.max(10),
});

const SpecPoolResponseSchema = z
	.object({
		version: z.literal('spec_pool_v2.0'),
		event_seed: z.string().min(1).max(80),
		quality_gate: z.object({
			mode: z.enum(['NORMAL', 'SAFE_FALLBACK']),
			forbid_assumptions: z.array(z.string().min(3).max(120)).min(1),
			allowed_families: z.array(z.string().min(2).max(40)).min(0).max(12),
		}),
		missions: z.array(MissionSpecSchema).min(1).max(24),
	})
	.transform((data) => ({
		version: data.version,
		eventSeed: data.event_seed,
		qualityGate: {
			mode: data.quality_gate.mode,
			forbidAssumptions: data.quality_gate.forbid_assumptions,
			allowedFamilies: data.quality_gate.allowed_families,
		},
		missions: data.missions.map((mission) => ({
			specId: mission.spec_id,
			idempotencyKey: mission.idempotency_key,
			phase: mission.phase,
			intent: mission.intent,
			tone: mission.tone,
			shotType: mission.shot_type,
			trigger: mission.trigger,
			fallback: mission.fallback,
			dualCameraInstruction: mission.dual_camera_instruction,
			socialRisk: mission.social_risk,
			accessibilityNotes: mission.accessibility_notes,
			tags: mission.tags,
		})),
	}));

export type SpecPoolResponse = z.infer<typeof SpecPoolResponseSchema>;

export function parseSpecPoolResponse(outputText: string) {
	const parsed = JSON.parse(outputText);
	return SpecPoolResponseSchema.safeParse(parsed);
}

// ============================================================================
// Flow Critic V1 Schema
// ============================================================================

const FlowCriticMissionSchema = z.object({
	spec_id: z.string().min(3).max(140),
	idempotency_key: z
		.string()
		.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
		.min(8)
		.max(100),
	feasibility_score: z.number().int().min(0).max(10),
	context_alignment_score: z.number().int().min(0).max(10),
	novelty_score: z.number().int().min(0).max(10),
	dual_camera_score: z.number().int().min(0).max(10),
	risk_score: z.number().int().min(0).max(10),
	decision: z.enum(['KEEP', 'REWRITE', 'DROP']),
	reason_codes: z
		.array(
			z.enum([
				'ASSUMPTION_CREEP',
				'TOO_GENERIC',
				'TRIGGER_NOT_OBSERVABLE',
				'FALLBACK_WEAK',
				'DUAL_CAMERA_INCOMPLETE',
				'DUAL_CAMERA_AMBIGUOUS',
				'ACCESSIBILITY_INCOMPLETE',
				'ACCESSIBILITY_AMBIGUOUS',
				'RISK_TOO_HIGH',
				'REPETITIVE_INTENT',
				'PHASE_COVERAGE_GAP',
				'SHOT_TYPE_OVERREPRESENTED',
				'CONSTRAINT_VIOLATION',
			]),
		)
		.min(0)
		.max(6),
	patch_hints: z.array(z.string().min(4).max(90)).min(0).max(3),
});

const FlowCriticResponseSchema = z
	.object({
		missions: z.array(FlowCriticMissionSchema).min(1).max(48),
		set_level_audit: z.object({
			phase_coverage: z.object({
				required_phases: z.array(z.string().min(3).max(16)).min(0).max(8),
				covered_phases: z.array(z.string().min(3).max(16)).min(0).max(8),
				missing_phases: z.array(z.string().min(3).max(16)).min(0).max(8),
			}),
			shot_type_counts: z
				.array(
					z.object({
						shot_type: z.string().min(3).max(40),
						count: z.number().int().min(0).max(999),
					}),
				)
				.min(0)
				.max(32),
			social_risk_stats: z.object({
				kept_count: z.number().int().min(0).max(999),
				rewrite_count: z.number().int().min(0).max(999),
				dropped_count: z.number().int().min(0).max(999),
				high_risk_ratio: z.number().min(0).max(1),
			}),
			variety_violations: z.array(z.string().min(4).max(120)).min(0).max(12),
		}),
	})
	.transform((data) => ({
		missions: data.missions.map((mission) => ({
			specId: mission.spec_id,
			idempotencyKey: mission.idempotency_key,
			feasibilityScore: mission.feasibility_score,
			contextAlignmentScore: mission.context_alignment_score,
			noveltyScore: mission.novelty_score,
			dualCameraScore: mission.dual_camera_score,
			riskScore: mission.risk_score,
			decision: mission.decision,
			reasonCodes: mission.reason_codes,
			patchHints: mission.patch_hints,
		})),
		setLevelAudit: {
			phaseCoverage: {
				requiredPhases: data.set_level_audit.phase_coverage.required_phases,
				coveredPhases: data.set_level_audit.phase_coverage.covered_phases,
				missingPhases: data.set_level_audit.phase_coverage.missing_phases,
			},
			shotTypeCounts: data.set_level_audit.shot_type_counts.map((item) => ({
				shotType: item.shot_type,
				count: item.count,
			})),
			socialRiskStats: {
				keptCount: data.set_level_audit.social_risk_stats.kept_count,
				rewriteCount: data.set_level_audit.social_risk_stats.rewrite_count,
				droppedCount: data.set_level_audit.social_risk_stats.dropped_count,
				highRiskRatio: data.set_level_audit.social_risk_stats.high_risk_ratio,
			},
			varietyViolations: data.set_level_audit.variety_violations,
		},
	}));

export type FlowCriticResponse = z.infer<typeof FlowCriticResponseSchema>;

export function parseFlowCriticResponse(outputText: string) {
	const parsed = JSON.parse(outputText);
	return FlowCriticResponseSchema.safeParse(parsed);
}

// ============================================================================
// Flow Rewrite V1 Schema
// ============================================================================

const RevisedSpecSchema = z.object({
	spec_id: z.string().min(3).max(140),
	idempotency_key: z
		.string()
		.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
		.min(8)
		.max(100),
	phase: z.enum(['ARRIVAL', 'WARMUP', 'PEAK', 'CLOSING']),
	intent: z.string().min(10).max(140),
	tone: z.enum(['NONE', 'PLAYFUL', 'CINEMATIC', 'DOCUMENTARY']),
	shot_type: z.enum([
		'GROUP_SELFIE',
		'CANDID',
		'DETAIL',
		'TWO_PERSPECTIVE',
		'REACTION',
		'STORY',
		'LOCATION_ESTABLISHING',
	]),
	trigger: z.string().min(10).max(160),
	fallback: z.string().min(10).max(160),
	dual_camera_instruction: z.string().min(20).max(180),
	social_risk: z.enum(['LOW', 'MED', 'HIGH']),
	accessibility_notes: z.string().min(20).max(180),
	tags: z
		.array(
			z
				.string()
				.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
				.min(2)
				.max(24),
		)
		.min(2)
		.max(10),
});

const FlowRewriteResponseSchema = z
	.object({
		decision: z.enum(['REWRITE', 'DROP']),
		revised_spec: RevisedSpecSchema.nullable(),
		change_summary: z.array(z.string().min(6).max(110)).min(1).max(4),
		validation: z.object({
			violations: z.array(z.string().min(6).max(120)).min(0).max(8),
		}),
	})
	.transform((data) => ({
		decision: data.decision,
		revisedSpec: data.revised_spec
			? {
					specId: data.revised_spec.spec_id,
					idempotencyKey: data.revised_spec.idempotency_key,
					phase: data.revised_spec.phase,
					intent: data.revised_spec.intent,
					tone: data.revised_spec.tone,
					shotType: data.revised_spec.shot_type,
					trigger: data.revised_spec.trigger,
					fallback: data.revised_spec.fallback,
					dualCameraInstruction: data.revised_spec.dual_camera_instruction,
					socialRisk: data.revised_spec.social_risk,
					accessibilityNotes: data.revised_spec.accessibility_notes,
					tags: data.revised_spec.tags,
				}
			: null,
		changeSummary: data.change_summary,
		validation: {
			violations: data.validation.violations,
		},
	}));

export type FlowRewriteResponse = z.infer<typeof FlowRewriteResponseSchema>;

export function parseFlowRewriteResponse(outputText: string) {
	const parsed = JSON.parse(outputText);
	return FlowRewriteResponseSchema.safeParse(parsed);
}

// ============================================================================
// Flow Render Locales V2 Schema
// ============================================================================

const RenderLocalesMissionSchema = z.object({
	spec_id: z.string().min(1),
	locale: z.string().min(2),
	title: z.string().min(3).max(60),
	body: z.string().min(8).max(160),
	ui_description: z.string().min(12).max(280),
	tone: z.enum(['PLAYFUL', 'CINEMATIC', 'DOCUMENTARY']),
});

const FlowRenderLocalesResponseSchema = z
	.object({
		schema_name: z.literal('flow.render_locales.v2'),
		missions: z.array(RenderLocalesMissionSchema).min(1),
	})
	.transform((data) => ({
		schemaName: data.schema_name,
		missions: data.missions.map((mission) => ({
			specId: mission.spec_id,
			locale: mission.locale,
			title: mission.title,
			body: mission.body,
			uiDescription: mission.ui_description,
			tone: mission.tone,
		})),
	}));

export type FlowRenderLocalesResponse = z.infer<typeof FlowRenderLocalesResponseSchema>;

export function parseFlowRenderLocalesResponse(outputText: string) {
	const parsed = JSON.parse(outputText);
	return FlowRenderLocalesResponseSchema.safeParse(parsed);
}
