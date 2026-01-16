import { GetEventDetailsResponse } from '@flow/shared';
import { NavigatorScreenParams } from '@react-navigation/native';
import type { StackNavigationOptions } from '@react-navigation/stack';

/**
 * Header Options
 *
 * Custom options for configuring the Header component.
 * These extend React Navigation's standard options with app-specific header behavior.
 */
export interface HeaderOptions {
	/** Title text to display in header (undefined = no title) */
	title?: string;
	/** Show skeleton loader instead of title */
	titleLoading?: boolean;
	/** Show back button (undefined = auto-detect from navigation history) */
	showBack?: boolean;
	/** Customize back button behavior and icon */
	back?: {
		icon?: string;
		onPress?: () => void;
	};
	/** Show notification bell icon (default: true) */
	showNotifications?: boolean;
	/** Additional action buttons on the right side */
	actions?: Array<{
		icon?: string;
		text?: string;
		onPress: () => void;
		disabled?: boolean;
	}>;
}

// Auth Stack Navigator
export type AuthStackParamList = {
	Welcome: undefined;
	UserAuth: undefined;
	ValidateOtp: { phoneNumber: { raw: string; formatted: string } } | undefined;
	CompleteProfile: undefined;
	TermsConditions: undefined;
};

// Feed Stack Navigator (nested inside FeedTab)
export type FeedStackParamList = {
	FeedRoot: { refresh?: number } | undefined;
	EventDetails: {
		eventId: string;
		openInviteModal?: boolean;
		initialIndex?: number;
		initialPov?: 'front' | 'rear';
		refresh?: number;
		initialEventDetails?: GetEventDetailsResponse;
		initialTab?: 'gallery' | 'details' | 'guests';
	};
	Notifications: undefined;
	EditEvent: { eventId: string };
};

// Camera Stack Navigator (root level)
export type CameraStackParamList = {
	Camera: { eventId: string; promptId: string; promptTitle: string; eventDetails?: GetEventDetailsResponse };
	PhotoPreview: {
		eventId: string;
		photos: { backPhoto: string; frontPhoto: string };
		promptId: string;
		promptTitle: string;
		eventDetails?: GetEventDetailsResponse;
	};
};

// Create Stack Navigator (nested inside CreateTab)
export type CreateStackParamList = {
	CreateRoot: { previousTab?: keyof MainTabParamList } | undefined;
};

// Profile Stack Navigator (nested inside ProfileTab)
export type ProfileStackParamList = {
	ProfileRoot: { userId?: string } | undefined;
	Settings: undefined;
	Legal: undefined;
};

// Main Tab Navigator
export type MainTabParamList = {
	FeedTab: NavigatorScreenParams<FeedStackParamList>;
	CreateTab: NavigatorScreenParams<CreateStackParamList>;
	ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

// Root Stack Navigator (top level - switches between Auth, Main, and Camera)
export type RootStackParamList = {
	Auth: NavigatorScreenParams<AuthStackParamList>;
	Main: NavigatorScreenParams<MainTabParamList>;
	CameraStack: NavigatorScreenParams<CameraStackParamList>;
};

// Re-export for backward compatibility during migration
export type { RootStackParamList as LegacyRootStackParamList };

/**
 * Stack Screen Options
 *
 * Combines React Navigation's StackNavigationOptions with our custom HeaderOptions.
 * Use this type when defining screen options to get full type safety for both
 * standard navigation options and custom header configuration.
 *
 * @example
 * ```tsx
 * const screenOptions: Partial<StackScreenOptions> = {
 *   title: 'My Screen',
 *   showBack: true,
 *   back: { icon: 'close' },
 *   headerShown: true,
 * };
 * ```
 */
export type StackScreenOptions = StackNavigationOptions & HeaderOptions;
