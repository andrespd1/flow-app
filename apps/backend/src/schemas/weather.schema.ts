import { z } from 'zod';

/**
 * Zod schema for WeatherData validation
 * Validates weather data structure from external API and database cache
 */
export const WeatherDataSchema = z.object({
	temperature: z.number(),
	feelsLike: z.number(),
	minTemperature: z.number(),
	maxTemperature: z.number(),
	condition: z.string().min(1, 'Weather condition must not be empty'),
	icon: z.string().min(1, 'Weather icon must not be empty'),
});

/**
 * Type inferred from the schema (matches WeatherData from @flow/shared)
 */
export type WeatherDataType = z.infer<typeof WeatherDataSchema>;
