import { Mixpanel } from 'mixpanel-react-native';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Localization from 'expo-localization';
import * as Application from 'expo-application';
import type { UserProperties, SuperProperties, AnalyticsEventName, AnalyticsEventMap } from './types';

class AnalyticsService {
	public mixpanel: Mixpanel | null = null;
	private isInitialized = false;
	private sessionId: string | null = null;
	private sessionStartTime: number | null = null;
	private appOpenTime: number | null = null;

	async initialize(): Promise<void> {
		if (this.isInitialized) {
			return;
		}

		try {
			const token = this.getMixpanelToken();

			if (!token) {
				if (__DEV__) {
					console.warn('Analytics: Mixpanel token not configured, analytics disabled');
				}
				return;
			}

			this.mixpanel = new Mixpanel(token, false, false);
			await this.mixpanel.init();
			await this.registerSuperProperties();

			this.sessionId = this.generateSessionId();
			this.sessionStartTime = Date.now();
			this.isInitialized = true;
		} catch (error) {
			console.error('Analytics: Failed to initialize', error);
		}
	}

	private getMixpanelToken(): string | null {
		const envToken = Constants.expoConfig?.extra?.mixpanelToken;

		if (envToken && typeof envToken === 'string') {
			return envToken;
		}

		return null;
	}

	private async registerSuperProperties(): Promise<void> {
		if (!this.mixpanel) return;

		try {
			const appVersion = Application.nativeApplicationVersion || '1.0.0';
			const osVersion = Platform.OS === 'ios' ? Device.osVersion || 'unknown' : `${Platform.Version}`;
			const locales = Localization.getLocales();
			const deviceLocale = locales?.[0]?.languageCode || 'unknown';

			const superProps: SuperProperties = {
				app_version: appVersion,
				platform: 'mobile',
				os: Platform.OS as 'ios' | 'android',
				os_version: osVersion,
				device_model: Device.modelName || 'unknown',
				device_locale: deviceLocale,
				environment: __DEV__ ? 'development' : 'production',
			};

			this.mixpanel.registerSuperProperties(superProps);
		} catch (error) {
			console.error('Analytics: Failed to register super properties', error);
		}
	}

	private generateSessionId(): string {
		return `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;
	}

	async identify(userId: string, properties?: UserProperties): Promise<void> {
		if (!this.mixpanel) return;

		try {
			await this.mixpanel.identify(userId);

			if (properties) {
				this.mixpanel.getPeople().set(properties);
			}
		} catch (error) {
			console.error('Analytics: Failed to identify user', error);
		}
	}

	async reset(): Promise<void> {
		if (!this.mixpanel) return;

		try {
			this.mixpanel.reset();
			this.sessionId = null;
			this.sessionStartTime = null;
			this.appOpenTime = null;
		} catch (error) {
			console.error('Analytics: Failed to reset', error);
		}
	}

	/**
	 * Track an analytics event with type-safe properties
	 */
	async track<T extends AnalyticsEventName>(eventName: T, properties?: AnalyticsEventMap[T]): Promise<void> {
		if (!this.mixpanel || !this.isInitialized) {
			return;
		}

		try {
			if (this.shouldSampleEvent(eventName)) {
				return;
			}

			const enrichedProperties = {
				...properties,
				session_id: this.sessionId,
				timestamp: new Date().toISOString(),
			};

			this.mixpanel.track(eventName, enrichedProperties);
		} catch (error) {
			console.error(`Analytics: Failed to track event "${eventName}"`, error);
		}
	}

	private shouldSampleEvent(eventName: AnalyticsEventName): boolean {
		const sampledEvents: AnalyticsEventName[] = ['feed_refreshed', 'event_details_tab_changed'];

		if (sampledEvents.includes(eventName)) {
			return Math.random() >= 0.1;
		}

		return false;
	}

	async trackAppOpened(properties: AnalyticsEventMap['app_opened']): Promise<void> {
		this.appOpenTime = Date.now();
		this.sessionId = this.generateSessionId();
		this.sessionStartTime = Date.now();
		await this.track('app_opened', properties);
	}

	async trackAppBackgrounded(): Promise<void> {
		if (!this.appOpenTime) return;

		const sessionDuration = Math.floor((Date.now() - this.appOpenTime) / 1000);
		await this.track('app_backgrounded', { session_duration_seconds: sessionDuration });
	}

	async flush(): Promise<void> {
		if (!this.mixpanel) return;

		try {
			this.mixpanel.flush();
		} catch (error) {
			console.error('Analytics: Failed to flush events', error);
		}
	}
}

export const analyticsService = new AnalyticsService();
