import logger from './logger';

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';
const OPENWEATHER_GEO_URL = 'https://api.openweathermap.org/geo/1.0';

if (!OPENWEATHER_API_KEY) {
	logger.warn(
		'OPENWEATHER_API_KEY not configured - weather features will be disabled',
	);
}

export interface WeatherData {
	provider: 'openweathermap';
	fetchedAt: string;
	forecast: {
		temperature: {
			current: number;
			min: number;
			max: number;
			feelsLike: number;
			unit: 'celsius';
		};
		condition: {
			main: string;
			description: string;
			icon: string;
		};
		humidity: number;
		pressure: number;
		visibility: number;
		precipitation: {
			probability: number;
			rain?: number;
			snow?: number;
		};
		wind: {
			speed: number;
			direction: number;
			gust?: number;
		};
		uv: number;
		sunrise: string;
		sunset: string;
	};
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
): Promise<WeatherData | null> {
	if (!OPENWEATHER_API_KEY) {
		logger.warn('Weather fetch skipped - no API key configured');
		return null;
	}

	try {
		const url = `${OPENWEATHER_BASE_URL}/weather?lat=${lat}&lon=${lng}&appid=${OPENWEATHER_API_KEY}&units=metric`;

		logger.info('Fetching weather data', { lat, lng });

		const response = await fetch(url);

		if (!response.ok) {
			logger.error('OpenWeatherMap API error', {
				status: response.status,
				statusText: response.statusText,
			});
			return null;
		}

		const data: OpenWeatherResponse = (await response.json()) as any;

		const weatherData: WeatherData = {
			provider: 'openweathermap',
			fetchedAt: new Date().toISOString(),
			forecast: {
				temperature: {
					current: Math.round(data.main.temp),
					min: Math.round(data.main.temp_min),
					max: Math.round(data.main.temp_max),
					feelsLike: Math.round(data.main.feels_like),
					unit: 'celsius',
				},
				condition: {
					main: data.weather[0].main,
					description: data.weather[0].description,
					icon: data.weather[0].icon,
				},
				humidity: data.main.humidity,
				pressure: data.main.pressure,
				visibility: data.visibility,
				precipitation: {
					probability: Math.round((data.pop ?? 0) * 100),
					rain: data.rain?.['1h'] ?? data.rain?.['3h'],
					snow: data.snow?.['1h'] ?? data.snow?.['3h'],
				},
				wind: {
					speed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
					direction: data.wind.deg,
					gust: data.wind.gust ? Math.round(data.wind.gust * 3.6) : undefined,
				},
				uv: 0, // Current weather endpoint doesn't include UV, would need separate call
				sunrise: new Date(data.sys.sunrise * 1000).toISOString(),
				sunset: new Date(data.sys.sunset * 1000).toISOString(),
			},
		};

		logger.info('Weather data fetched successfully', {
			lat,
			lng,
			condition: weatherData.forecast.condition.main,
			temperature: weatherData.forecast.temperature.current,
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

		const data: ReverseGeocodingResponse[] = (await response.json()) as ReverseGeocodingResponse[];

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
