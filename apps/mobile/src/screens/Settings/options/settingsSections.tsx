import React from 'react';
import { MessageDescriptor } from 'react-intl';
import { settingsMessages } from '../settingsMessages';
import LogoutBottomSheet from './LogoutBottomSheet';
import DeleteAccountBottomSheet from './DeleteAccountBottomSheet';
import LanguageBottomSheet from './LanguageBottomSheet';
import { THEME_COLORS } from '@src/theme/colors';

type SettingActionType = 'bottomSheet' | 'navigation' | 'alert' | 'action';

interface BaseSettingItem {
	key: string;
	labelMessage: MessageDescriptor;
	icon: {
		name: string;
		library: 'ionicons' | 'feather';
		size: 'md';
	};
	color?: string;
}

interface BottomSheetSettingItem extends BaseSettingItem {
	type: 'bottomSheet';
	bottomSheetComponent: React.ComponentType<{
		visible: boolean;
		onClose: () => void;
	}>;
}

interface NavigationSettingItem extends BaseSettingItem {
	type: 'navigation';
	screen: string;
	params?: Record<string, unknown>;
}

interface AlertSettingItem extends BaseSettingItem {
	type: 'alert';
	alertTitle: string;
	alertMessage: string;
}

interface ActionSettingItem extends BaseSettingItem {
	type: 'action';
	actionKey: string;
}

export type SettingItem = BottomSheetSettingItem | NavigationSettingItem | AlertSettingItem | ActionSettingItem;

export interface SettingSection {
	key: string;
	labelMessage: MessageDescriptor;
	items: SettingItem[];
}

export const settingsSections: SettingSection[] = [
	{
		key: 'profile',
		labelMessage: settingsMessages.profileSection,
		items: [
			{
				key: 'language',
				type: 'bottomSheet',
				labelMessage: settingsMessages.language,
				icon: { name: 'globe-outline', library: 'ionicons', size: 'md' },
				bottomSheetComponent: LanguageBottomSheet,
			},
		],
	},
	{
		key: 'support',
		labelMessage: settingsMessages.supportSection,
		items: [
			{
				key: 'reportBug',
				type: 'action',
				labelMessage: settingsMessages.reportBug,
				icon: { name: 'bug-outline', library: 'ionicons', size: 'md' },
				actionKey: 'reportBug',
			},
			{
				key: 'termsPrivacy',
				type: 'alert',
				labelMessage: settingsMessages.termsPrivacy,
				icon: { name: 'document-text-outline', library: 'ionicons', size: 'md' },
				alertTitle: 'Terms & Privacy',
				alertMessage: 'Coming soon',
			},
		],
	},
	{
		key: 'account',
		labelMessage: settingsMessages.accountSection,
		items: [
			{
				key: 'logout',
				type: 'bottomSheet',
				labelMessage: settingsMessages.logout,
				icon: { name: 'log-out-outline', library: 'ionicons', size: 'md' },
				bottomSheetComponent: LogoutBottomSheet,
			},
		],
	},
	{
		key: 'advanced',
		labelMessage: settingsMessages.advancedOptions,
		items: [
			{
				key: 'deleteAccount',
				type: 'bottomSheet',
				labelMessage: settingsMessages.deleteAccount,
				icon: { name: 'trash-outline', library: 'ionicons', size: 'md' },
				color: THEME_COLORS.error,
				bottomSheetComponent: DeleteAccountBottomSheet,
			},
		],
	},
];
