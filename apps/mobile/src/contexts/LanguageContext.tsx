import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { IntlProvider } from 'react-intl';
import { USER_LANGUAGE_KEY } from '@src/constants';
import translations, { type SupportedLocale } from '@src/locales';

type Locale = SupportedLocale;

interface LanguageContextValue {
	locale: Locale;
	setLocale: (locale: Locale) => Promise<void>;
	isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const useLanguage = () => {
	const context = useContext(LanguageContext);
	if (!context) {
		throw new Error('useLanguage must be used within LanguageProvider');
	}
	return context;
};

interface LanguageProviderProps {
	children: React.ReactNode;
}

export const LanguageProvider = ({ children }: LanguageProviderProps) => {
	const [localeState, setLocaleState] = useState<Locale>('en');
	const [isLoading, setIsLoading] = useState(true);

	// Load language from AsyncStorage on mount
	useEffect(() => {
		const loadLanguage = async () => {
			try {
				const storedLanguage = await AsyncStorage.getItem(USER_LANGUAGE_KEY);
				if (storedLanguage === 'en' || storedLanguage === 'es') {
					setLocaleState(storedLanguage);
				}
			} catch (error) {
				// Silently fail and use default locale
			} finally {
				setIsLoading(false);
			}
		};

		loadLanguage();
	}, []);

	const setLocale = useCallback(async (newLocale: Locale) => {
		await AsyncStorage.setItem(USER_LANGUAGE_KEY, newLocale);
		setLocaleState(newLocale);
	}, []);

	const value: LanguageContextValue = useMemo(
		() => ({
			locale: localeState,
			setLocale,
			isLoading,
		}),
		[localeState, setLocale, isLoading],
	);

	return (
		<LanguageContext.Provider value={value}>
			<IntlProvider locale={localeState} messages={translations[localeState]}>
				{children}
			</IntlProvider>
		</LanguageContext.Provider>
	);
};
