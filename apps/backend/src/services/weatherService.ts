import { prisma } from '@config/db-client';
import logger from '@config/logger';
import { fetchWeatherData } from '@config/openweathermap';
import { getUtcNow } from '@utilities';
import { WeatherData } from '@flow/shared/entities';

function isWeatherData(data: unknown): data is WeatherData {
	if (!data || typeof data !== 'object') return false;

	const obj = data as Record<string, unknown>;
	return (
		typeof obj.provider === 'string' &&
		typeof obj.fetchedAt === 'string' &&
		obj.forecast !== null &&
		typeof obj.forecast === 'object'
	);
}

export class WeatherService {
	async getWeatherForEvent(
		eventId: string,
		lat: number,
		lng: number,
		eventDate: Date,
	): Promise<WeatherData | null> {
		try {
			const today = getUtcNow();
			today.setHours(0, 0, 0, 0);

			const eventDateOnly = new Date(eventDate);
			eventDateOnly.setHours(0, 0, 0, 0);

			// Check for cached weather data from today
			const cachedWeather = await prisma.weatherCache.findFirst({
				where: {
					eventId,
					lat,
					lng,
					eventDateUtc: eventDateOnly,
					fetchedAtUtc: {
						gte: today, // Fetched today
					},
				},
				orderBy: {
					fetchedAtUtc: 'desc',
				},
			});

			if (cachedWeather) {
				logger.info('Using cached weather data', {
					eventId,
					cacheAge: Date.now() - cachedWeather.fetchedAtUtc.getTime(),
				});

				if (isWeatherData(cachedWeather.data)) {
					return cachedWeather.data;
				} else {
					logger.warn('Cached weather data is invalid, refetching', {
						eventId,
					});
				}
			}

			// Fetch fresh weather data
			const weatherData = await fetchWeatherData(lat, lng);

			if (!weatherData) {
				logger.warn('Failed to fetch weather data', { eventId, lat, lng });
				return null;
			}

			// Cache the weather data
			await prisma.weatherCache.create({
				data: {
					eventId,
					lat,
					lng,
					eventDateUtc: eventDateOnly,
					data: JSON.parse(JSON.stringify(weatherData)),
				},
			});

			logger.info('Weather data fetched and cached', {
				eventId,
				condition: weatherData.forecast.condition.main,
			});

			return weatherData;
		} catch (error: any) {
			logger.error('Error getting weather for event', {
				error: error.message,
				eventId,
				lat,
				lng,
			});
			return null;
		}
	}

	async cleanupOldWeatherCache(daysToKeep: number = 7): Promise<void> {
		try {
			const cutoffDate = getUtcNow();
			cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

			const deleted = await prisma.weatherCache.deleteMany({
				where: {
					fetchedAtUtc: {
						lt: cutoffDate,
					},
				},
			});

			logger.info('Cleaned up old weather cache', {
				deletedCount: deleted.count,
				cutoffDate,
			});
		} catch (error: any) {
			logger.error('Error cleaning up weather cache', {
				error: error.message,
			});
		}
	}
}

export const weatherService = new WeatherService();
