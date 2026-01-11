import { defineMessages } from 'react-intl';

const SCOPE = 'flow.screens.Settings';

export const settingsMessages = defineMessages({
	// Section headers
	profileSection: {
		id: `${SCOPE}.profileSection`,
		defaultMessage: 'Profile',
	},
	supportSection: {
		id: `${SCOPE}.supportSection`,
		defaultMessage: 'Support',
	},
	accountSection: {
		id: `${SCOPE}.accountSection`,
		defaultMessage: 'Account',
	},
	advancedSection: {
		id: `${SCOPE}.advancedSection`,
		defaultMessage: 'Advanced',
	},

	// Profile options
	language: {
		id: `${SCOPE}.languageSelection`,
		defaultMessage: 'Language selection',
	},

	// Support options
	reportBug: {
		id: `${SCOPE}.reportBug`,
		defaultMessage: 'Report a bug',
	},
	termsPrivacy: {
		id: `${SCOPE}.termsPrivacy`,
		defaultMessage: 'Terms & Privacy',
	},

	// Account options
	logout: {
		id: `${SCOPE}.logout`,
		defaultMessage: 'Log out',
	},

	// Advanced options
	developerMode: {
		id: `${SCOPE}.developerMode`,
		defaultMessage: 'Developer mode',
	},
	deleteAccount: {
		id: `${SCOPE}.deleteAccount`,
		defaultMessage: 'Delete account',
	},

	// Footer
	version: {
		id: `${SCOPE}.version`,
		defaultMessage: 'v.{version} Flow © 2025',
	},
	advancedOptions: {
		id: `${SCOPE}.advancedOptions`,
		defaultMessage: 'Advanced options',
	},

	// Logout confirmation
	logoutConfirmTitle: {
		id: `${SCOPE}.logoutConfirmTitle`,
		defaultMessage: 'Log out of Flow?',
	},
	logoutConfirmMessage: {
		id: `${SCOPE}.logoutConfirmMessage`,
		defaultMessage: "You'll need to sign in again with your phone number to access your events and photos.",
	},
	logoutConfirm: {
		id: `${SCOPE}.logoutConfirm`,
		defaultMessage: 'Confirm',
	},
	logoutDismiss: {
		id: `${SCOPE}.logoutDismiss`,
		defaultMessage: 'Dismiss',
	},

	// Delete account confirmation
	deleteAccountConfirmTitle: {
		id: `${SCOPE}.deleteAccountConfirmTitle`,
		defaultMessage: 'Delete your account?',
	},
	deleteAccountConfirmMessage: {
		id: `${SCOPE}.deleteAccountConfirmMessage`,
		defaultMessage: "This will permanently delete your profile, all events, and photos. Your friends won't be able to find or invite you anymore.",
	},
	deleteAccountWarning: {
		id: `${SCOPE}.deleteAccountWarning`,
		defaultMessage: 'This action cannot be undone.',
	},
	deleteAccountConfirm: {
		id: `${SCOPE}.deleteAccountConfirm`,
		defaultMessage: 'Confirm',
	},
	deleteAccountDismiss: {
		id: `${SCOPE}.deleteAccountDismiss`,
		defaultMessage: 'Dismiss',
	},
	deleteAccountSlide: {
		id: `${SCOPE}.deleteAccountSlide`,
		defaultMessage: 'Delete account',
	},
	deleteAccountError: {
		id: `${SCOPE}.deleteAccountError`,
		defaultMessage: 'Error',
	},
	deleteAccountAlreadyDeleted: {
		id: `${SCOPE}.deleteAccountAlreadyDeleted`,
		defaultMessage: 'This account has already been deleted.',
	},
	deleteAccountErrorMessage: {
		id: `${SCOPE}.deleteAccountErrorMessage`,
		defaultMessage: 'Failed to delete account. Please try again.',
	},
	deleteAccountFinalConfirmTitle: {
		id: `${SCOPE}.deleteAccountFinalConfirmTitle`,
		defaultMessage: 'Are you absolutely sure?',
	},
	deleteAccountFinalConfirmMessage: {
		id: `${SCOPE}.deleteAccountFinalConfirmMessage`,
		defaultMessage: 'This will permanently delete your account and all your data. This action cannot be undone.',
	},
	deleteAccountFinalConfirm: {
		id: `${SCOPE}.deleteAccountFinalConfirm`,
		defaultMessage: 'Delete Account',
	},
	deleteAccountFinalCancel: {
		id: `${SCOPE}.deleteAccountFinalCancel`,
		defaultMessage: 'Cancel',
	},

	// Language selection
	languageBottomSheetTitle: {
		id: `${SCOPE}.languageBottomSheetTitle`,
		defaultMessage: 'Language',
	},
	languageBottomSheetDescription: {
		id: `${SCOPE}.languageBottomSheetDescription`,
		defaultMessage: 'Choose your preferred language',
	},
	languageEnglish: {
		id: `${SCOPE}.languageEnglish`,
		defaultMessage: 'English',
	},
	languageSpanish: {
		id: `${SCOPE}.languageSpanish`,
		defaultMessage: 'Español',
	},
	languageUpdate: {
		id: `${SCOPE}.languageUpdate`,
		defaultMessage: 'Update',
	},
	languageCancel: {
		id: `${SCOPE}.languageCancel`,
		defaultMessage: 'Cancel',
	},
	languageUpdateSuccess: {
		id: `${SCOPE}.languageUpdateSuccess`,
		defaultMessage: 'Language updated successfully',
	},
	languageUpdateError: {
		id: `${SCOPE}.languageUpdateError`,
		defaultMessage: 'Failed to update language',
	},
});
