import i18next from 'i18next';
import logger from './logger';
import { translations } from '@src/locales';

const SUPPORTED_LOCALES = ['en', 'es'] as const;
type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

const DEFAULT_LOCALE: SupportedLocale = 'en';

/**
 * Initialize i18next with translations from index.ts
 * Loads translation object from src/locales/index.ts
 */
function initI18n() {
	const resources: Record<string, any> = {};

	for (const locale of SUPPORTED_LOCALES) {
		resources[locale] = {
			translation: translations[locale],
		};

		logger.debug(`Loaded translations for locale: ${locale}`);
	}

	i18next.init({
		lng: DEFAULT_LOCALE,
		fallbackLng: DEFAULT_LOCALE,
		resources,
		interpolation: {
			escapeValue: false,
		},
		returnNull: false,
		returnEmptyString: false,
	});

	logger.info('i18next initialized', {
		supportedLocales: SUPPORTED_LOCALES,
		defaultLocale: DEFAULT_LOCALE,
	});
}

/**
 * Normalize locale string to supported locale
 * Examples: "en-US" -> "en", "es-CO" -> "es", "fr" -> "en" (fallback)
 */
function normalizeLocale(locale: string | null | undefined): SupportedLocale {
	if (!locale) {
		return DEFAULT_LOCALE;
	}

	const languageCode = locale.split('-')[0].toLowerCase();

	if (SUPPORTED_LOCALES.includes(languageCode as SupportedLocale)) {
		return languageCode as SupportedLocale;
	}

	logger.debug(`Unsupported locale "${locale}", falling back to ${DEFAULT_LOCALE}`);
	return DEFAULT_LOCALE;
}

/**
 * Translate a key with parameters for a specific locale
 * Falls back to English if key not found in selected locale
 * Returns the key itself if not found anywhere (last resort)
 */
function translate(locale: string | null | undefined, key: string, params?: Record<string, any>): string {
	const normalizedLocale = normalizeLocale(locale);

	const translation = i18next.t(key, {
		lng: normalizedLocale,
		...params,
	});

	if (translation === key && normalizedLocale !== DEFAULT_LOCALE) {
		logger.warn(
			`Translation key not found in locale ${normalizedLocale}, falling back to ${DEFAULT_LOCALE}`,
			{
				key,
				locale: normalizedLocale,
			},
		);

		return i18next.t(key, {
			lng: DEFAULT_LOCALE,
			...params,
		});
	}

	return translation;
}

/**
 * Check if data object contains translation metadata
 * Returns true if the data object contains translationKey
 */
function hasTranslationData(data: any): data is {
	translationKey: string;
	translationParams?: Record<string, any>;
} {
	return data && typeof data === 'object' && typeof data.translationKey === 'string';
}

initI18n();

export { translate, normalizeLocale, hasTranslationData, SUPPORTED_LOCALES, DEFAULT_LOCALE };
