import logger from './logger';
import type { WeatherData } from '@flow/shared/entities';

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';
const OPENWEATHER_GEO_URL = 'https://api.openweathermap.org/geo/1.0';

if (!OPENWEATHER_API_KEY) {
	logger.warn(
		'OPENWEATHER_API_KEY not configured - weather features will be disabled',
	);
}

export interface OpenWeatherResponse {
	coord: { lon: number; lat: number };
	weather: Array<{
		id: number;
		main: string;
		description: string;
		icon: string;
	}>;
	base: string;
	main: {
		temp: number;
		feels_like: number;
		temp_min: number;
		temp_max: number;
		pressure: number;
		humidity: number;
	};
	visibility: number;
	wind: {
		speed: number;
		deg: number;
		gust?: number;
	};
	rain?: {
		'1h'?: number;
		'3h'?: number;
	};
	snow?: {
		'1h'?: number;
		'3h'?: number;
	};
	clouds: {
		all: number;
	};
	dt: number;
	sys: {
		type: number;
		id: number;
		country: string;
		sunrise: number;
		sunset: number;
	};
	timezone: number;
	id: number;
	name: string;
	cod: number;
	pop?: number; // Probability of precipitation (from forecast endpoint)
}

export interface ReverseGeocodingResponse {
	name: string;
	local_names?: Record<string, string>;
	lat: number;
	lon: number;
	country: string;
	state?: string;
}

export async function fetchWeatherData(
	lat: number,
	lng: number,
	daysToForecast?: number,
): Promise<WeatherData | null> {
	if (!OPENWEATHER_API_KEY) {
		logger.warn('Weather fetch skipped - no API key configured');
		return null;
	}

	try {
		let method = 'weather';
		let additionalParams = '';
		if (daysToForecast) {
			method = 'forecast';
			additionalParams = `&cnt=${daysToForecast}`;
		}

		let url = `${OPENWEATHER_BASE_URL}/${method}?lat=${lat}&lon=${lng}&appid=${OPENWEATHER_API_KEY}&units=metric${additionalParams}`;

		logger.info('Fetching weather data', { lat, lng });

		const response = await fetch(url);

		if (!response.ok) {
			logger.error('OpenWeatherMap API error', {
				status: response.status,
				statusText: response.statusText,
			});
			return null;
		}

		const data = (await response.json()) as any;
		let weatherData: WeatherData | null = null;

		switch (method) {
			case 'weather':
				weatherData = {
					temperature: data?.main?.temp,
					feelsLike: data?.main?.feels_like,
					minTemerature: data?.main?.temp_min,
					maxTemperature: data?.main?.temp_max,
					condition: data?.weather?.[0]?.main,
					icon: data?.weather?.[0]?.icon,
				};
				break;
			case 'forecast':
				weatherData = {
					temperature: data?.list?.[0]?.temp?.day,
					feelsLike: data?.list?.[0]?.feels_like?.day,
					minTemerature: data?.list?.[0]?.temp?.min,
					maxTemperature: data?.list?.[0]?.temp?.max,
					condition: data?.list?.[0]?.weather?.[0]?.main,
					icon: data?.list?.[0]?.weather?.[0]?.icon,
				};
				break;
		}

		logger.info('Weather data fetched successfully', {
			lat,
			lng,
			condition: weatherData?.condition,
			temperature: weatherData?.temperature,
		});

		return weatherData;
	} catch (error: any) {
		logger.error('Error fetching weather data', {
			error: error.message,
			lat,
			lng,
		});
		return null;
	}
}

export async function reverseGeocode(
	lat: number,
	lng: number,
): Promise<string | null> {
	if (!OPENWEATHER_API_KEY) {
		logger.warn('Reverse geocoding skipped - no API key configured');
		return null;
	}

	try {
		const url = `${OPENWEATHER_GEO_URL}/reverse?lat=${lat}&lon=${lng}&limit=1&appid=${OPENWEATHER_API_KEY}`;

		logger.info('Fetching country from coordinates', { lat, lng });

		const response = await fetch(url);

		if (!response.ok) {
			logger.error('OpenWeatherMap Geocoding API error', {
				status: response.status,
				statusText: response.statusText,
			});
			return null;
		}

		const data: ReverseGeocodingResponse[] =
			(await response.json()) as ReverseGeocodingResponse[];

		if (!data || data.length === 0) {
			logger.warn('No geocoding results found', { lat, lng });
			return null;
		}

		const country = data[0].country;

		logger.info('Country resolved successfully', {
			lat,
			lng,
			country,
		});

		return country;
	} catch (error: any) {
		logger.error('Error in reverse geocoding', {
			error: error.message,
			lat,
			lng,
		});
		return null;
	}
}
