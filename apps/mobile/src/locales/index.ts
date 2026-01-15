import en from './en';
import es from './es';

export type SupportedLocale = 'en' | 'es';

export const translations: Record<SupportedLocale, Record<string, string>> = {
	en,
	es,
};

export default translations;
