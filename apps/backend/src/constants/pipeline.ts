export const PIPELINE_RETRY_CONFIG = {
	QUALITY_GATE: { attempts: 3, delayMs: 1000 },
	BUDGET_PROPOSAL: { attempts: 2, delayMs: 500 },
	SPEC_POOL: { attempts: 2, delayMs: 500 },
	CRITIC: { attempts: 2, delayMs: 500 },
	REWRITE: { attempts: 2, delayMs: 500 },
	DISTRIBUTION: { attempts: 2, delayMs: 500 },
	RENDER_LOCALES: { attempts: 3, delayMs: 1000 },
} as const;

export const PIPELINE_RUN_MODES = {
	AUTO: 'AUTO',
	MANUAL: 'MANUAL',
	RESUME: 'RESUME',
} as const;

export const PIPELINE_TRIGGER_SOURCES = {
	EVENT_CREATED: 'EVENT_CREATED',
	INVITATION_ACCEPTED: 'INVITATION_ACCEPTED',
	MANUAL: 'MANUAL',
	CRON: 'CRON',
	RETRY: 'RETRY',
} as const;

export const PIPELINE_STEP_KEYS = {
	QUALITY_GATE: 'QUALITY_GATE',
	BUDGET_PROPOSAL: 'BUDGET_PROPOSAL',
	SPEC_POOL: 'SPEC_POOL',
	CRITIC: 'CRITIC',
	REWRITE: 'REWRITE',
	DISTRIBUTION: 'DISTRIBUTION',
	RENDER_LOCALES: 'RENDER_LOCALES',
} as const;
