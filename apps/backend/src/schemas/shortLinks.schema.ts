import { z } from 'zod';

/**
 * Zod schema for slug parameter validation
 */
export const SlugParamSchema = z.object({
	slug: z.string()
		.min(1, 'Slug is required')
		.max(100, 'Slug must not exceed 100 characters')
		.regex(/^[a-zA-Z0-9_-]+$/, 'Slug can only contain letters, numbers, hyphens, and underscores'),
});

/**
 * Type inferred from the schema
 */
export type SlugParam = z.infer<typeof SlugParamSchema>;
