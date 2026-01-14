/**
 * Base color palette - Design tokens from Figma
 * These are the raw color values that should not be used directly in components
 */
export const BASE_COLORS = {
	// Primary Orange Palette
	primary600: '#CC4A00',
	primary500: '#FF7518',
	primary400: '#E6540A',
	primary300: '#FF8C3D',
	primary200: '#FFB366',
	primary100: '#FFE5D1',
	primaryDarker: '#4D2A15',

	// Neutral Grayscale Palette
	neutral900: '#0A0A0A',
	neutral800: '#121212',
	neutral700: '#1E1E1E',
	neutral600: '#2A2A2A',
	neutral500: '#404040',
	neutral400: '#616161',
	neutral300: '#8A8A8A',
	neutral200: '#B3B3B3',
	neutral100: '#D9D9D9',
	neutral50: '#FFFFFF',

	// Secondary Purple Palette
	secondary600: '#7C3AED',
	secondary500: '#8B5CF6',
	secondary400: '#A78BFA',
	secondary300: '#C4B5FD',
	secondary200: '#DDD6FE',
	secondary100: '#F3F4F6',
	secondaryDisabledBg: '#2E1A4A',

	// Status Colors
	success600: '#059669',
	success500: '#10B981',
	warning600: '#D97706',
	warning500: '#F59E0B',
	error600: '#DC2626',
	error500: '#EF4444',
	errorDarker: '#531818',
	info600: '#1D4ED8',
	info500: '#3B82F6',

	// Special Colors
	black: '#000000',
	blackTransparent: 'rgba(0, 0, 0, 0.25)',
	white: '#FFFFFF',
	whiteTransparent: 'rgba(255, 255, 255, 0.25)',
	overlayOpacity: '#000000CC',
	inputDisabledBg: '#0F0F0F',
	pendingColor: '#F59E0B',
	confirmedColor: '#10B981',

	orangeGradient: ['#FF7518', '#DC2626'],
	purpleGradient: ['#8B5CF6', '#6366F1'],
	yellowGradient: ['#F59E0B', '#D97706'],
	pinkGradient: ['#EC4899', '#BE185D'],
	greenLightGradient: ['#84CC16', '#65A30D'],
	greenDarkGradient: ['#10B981', '#047857'],
	blueGradient: ['#06B6D4', '#0891B2'],
	greyGradient: ['#6B7280', '#374151'],
} as const;

/**
 * Semantic color mappings for the dark theme
 * Use these colors in components for consistent theming
 */
export const THEME_COLORS = {
	// Primary Actions & Branding
	primary: BASE_COLORS.primary500,
	primaryHover: BASE_COLORS.primary400,
	primaryActive: BASE_COLORS.primary600,
	primaryDisabled: BASE_COLORS.primaryDarker,
	primarySelected: BASE_COLORS.primaryDarker,

	// Secondary Actions
	secondary: BASE_COLORS.secondary600,
	secondaryHover: BASE_COLORS.secondary500,
	secondaryActive: BASE_COLORS.secondary400,
	secondaryDisabled: BASE_COLORS.secondaryDisabledBg,

	// Backgrounds
	background: BASE_COLORS.neutral800,
	backgroundSkeleton: BASE_COLORS.neutral600,
	backgroundSkeletonShimmer: BASE_COLORS.neutral500,

	surface: BASE_COLORS.neutral700,
	surfaceVariant: BASE_COLORS.neutral600,
	modal: BASE_COLORS.neutral600,
	dropdown: BASE_COLORS.neutral600,
	tooltip: BASE_COLORS.neutral500,
	overlay: BASE_COLORS.overlayOpacity,

	// Text Colors
	textOnBackground: BASE_COLORS.white,
	textOnSurface: BASE_COLORS.white,
	textOnPrimary: BASE_COLORS.white,
	textSecondary: BASE_COLORS.neutral200,
	textTertiary: BASE_COLORS.neutral300,
	textDisabled: BASE_COLORS.neutral400,
	textPlaceholder: BASE_COLORS.neutral300,
	textPrimary: BASE_COLORS.primary500,

	// Borders
	borderDefault: BASE_COLORS.neutral500,
	borderHover: BASE_COLORS.neutral400,
	borderActive: BASE_COLORS.primary500,
	borderFocus: BASE_COLORS.primary400,

	// Input States
	inputBackground: BASE_COLORS.neutral700,
	inputBackgroundDarker: BASE_COLORS.neutral800,
	inputBorder: BASE_COLORS.neutral500,
	inputText: BASE_COLORS.white,
	inputPlaceholder: BASE_COLORS.neutral300,
	inputFocusBorder: BASE_COLORS.primary400,
	inputErrorBorder: BASE_COLORS.error500,
	inputDisabledBg: BASE_COLORS.inputDisabledBg,
	inputSeparator: BASE_COLORS.neutral500,

	// Status Colors
	success: BASE_COLORS.success500,
	successDark: BASE_COLORS.success600,
	successText: BASE_COLORS.white,
	warning: BASE_COLORS.warning500,
	warningDark: BASE_COLORS.warning600,
	warningText: BASE_COLORS.black,
	error: BASE_COLORS.error500,
	errorDark: BASE_COLORS.error600,
	errorDarker: BASE_COLORS.errorDarker,
	errorText: BASE_COLORS.white,
	info: BASE_COLORS.info500,
	infoDark: BASE_COLORS.info600,
	infoText: BASE_COLORS.white,

	// Special States
	pending: BASE_COLORS.pendingColor,
	confirmed: BASE_COLORS.confirmedColor,
	focusRing: BASE_COLORS.primary500,

	// Button Colors - Structured by variant
	button: {
		primary: {
			background: BASE_COLORS.primary500,
			backgroundHover: BASE_COLORS.primary400,
			backgroundActive: BASE_COLORS.primary600,
			backgroundDisabled: BASE_COLORS.primaryDarker,
			textColor: BASE_COLORS.white,
			textDisabled: BASE_COLORS.neutral400,
		},
		secondary: {
			background: 'transparent',
			backgroundHover: 'transparent',
			backgroundActive: 'transparent',
			backgroundDisabled: 'transparent',
			textColor: BASE_COLORS.neutral200,
			textHover: 'rgba(179, 179, 179, 0.7)',
			textDisabled: BASE_COLORS.neutral400,
		},
		outline: {
			background: 'transparent',
			backgroundHover: 'rgba(217, 217, 217, 0.25)',
			backgroundActive: 'rgba(217, 217, 217, 0.25)',
			backgroundDisabled: 'rgba(217, 217, 217, 0.15)',
			borderColor: BASE_COLORS.neutral50,
			textColor: BASE_COLORS.white,
			textDisabled: BASE_COLORS.neutral400,
		},
		danger: {
			background: BASE_COLORS.error600,
			backgroundHover: BASE_COLORS.error500,
			backgroundActive: BASE_COLORS.error500,
			backgroundDisabled: 'rgba(220, 38, 38, 0.3)',
			textColor: BASE_COLORS.white,
			textDisabled: BASE_COLORS.neutral400,
		},
	},

	// Tertiary Elements
	tertiaryBorder: BASE_COLORS.neutral500,
	tertiaryText: BASE_COLORS.neutral200,
	tertiaryHoverBg: BASE_COLORS.neutral600,
	tertiaryHoverText: BASE_COLORS.white,

	dragHandle: BASE_COLORS.neutral300,
	optionInSheetBg: BASE_COLORS.neutral800,
	primaryActionNavigation: BASE_COLORS.primary600,
	selectedActionNavigation: BASE_COLORS.primary200,
	unselectedActionNavigation: BASE_COLORS.neutral300,

	eventsCarousel: {
		title: BASE_COLORS.neutral200,
		gradients: {
			party: BASE_COLORS.orangeGradient,
			gaming: BASE_COLORS.purpleGradient,
			food: BASE_COLORS.yellowGradient,
			entertainment: BASE_COLORS.pinkGradient,
			outdoor: BASE_COLORS.greenDarkGradient,
			activity: BASE_COLORS.greenLightGradient,
			social: BASE_COLORS.blueGradient,
			work: BASE_COLORS.greyGradient,
		},
		background: BASE_COLORS.neutral700,
		typeBadgeBg: BASE_COLORS.whiteTransparent,
		countBadgeBg: BASE_COLORS.whiteTransparent,
		pendingBadgeBg: BASE_COLORS.blackTransparent,
		confirmedStatusBadgeBg: BASE_COLORS.success600,
	},

	activeEventsCarousel: {
		title: BASE_COLORS.white,
		statusBadgeBg: BASE_COLORS.success600,
		statusText: BASE_COLORS.white,
		timeText: BASE_COLORS.white,
		locationText: BASE_COLORS.neutral50,
		photosBadgeBg: BASE_COLORS.blackTransparent,
		photosText: BASE_COLORS.white,
	},

	segmentedControl: {
		background: 'rgba(10, 10, 10, 0.7)',
		backgroundActive: BASE_COLORS.primary600,
		icon: BASE_COLORS.neutral300,
		iconActive: BASE_COLORS.white,
		text: BASE_COLORS.white,
	},

	imageCarousel: {
		gridIcon: BASE_COLORS.neutral100,
		gridIconBackground: 'rgba(10,10,10, 0.8)',
		promptUserData: BASE_COLORS.neutral200,
		promptInfo: BASE_COLORS.neutral300,
		pipShadow: BASE_COLORS.black,
	},

	feedItem: {
		background: BASE_COLORS.neutral900,
		footerElements: BASE_COLORS.neutral200,
		footerSeparator: BASE_COLORS.neutral500,
	},

	paginationDots: {
		indicatorBackground: 'rgba(255, 255, 255, 0.40)',
		indicatorBackgroundActive: BASE_COLORS.primary600,
	},

	createEvent: {
		scrollingIconsBackground: BASE_COLORS.primaryDarker,
		scrollingIconsColor: BASE_COLORS.white,
		eventCardGradient: BASE_COLORS.orangeGradient,
		eventCardEdit: BASE_COLORS.primaryDarker,
	},

	search: {
		background: BASE_COLORS.neutral700,
		border: BASE_COLORS.neutral500,
		focusBorder: BASE_COLORS.primary400,
		errorBorder: BASE_COLORS.error500,
		placeholder: BASE_COLORS.neutral300,
		text: BASE_COLORS.white,
		errorText: BASE_COLORS.error500,
		icon: BASE_COLORS.neutral300,
		optionsBackground: BASE_COLORS.neutral600,
		activeShadow: BASE_COLORS.primary600,
	},

	textArea: {
		background: BASE_COLORS.neutral700,
		backgroundDisabled: BASE_COLORS.inputDisabledBg,
		border: BASE_COLORS.neutral500,
		borderFocus: BASE_COLORS.primary400,
		borderError: BASE_COLORS.error500,
		text: BASE_COLORS.white,
		textDisabled: BASE_COLORS.neutral400,
		placeholder: BASE_COLORS.neutral300,
		shadowColor: BASE_COLORS.primary600,
		errorText: BASE_COLORS.error500,
		doneButton: {
			background: BASE_COLORS.primary500,
			text: BASE_COLORS.white,
			icon: BASE_COLORS.white,
		},
	},

	locationPill: {
		selectedBackground: 'rgba(77, 42, 21, 0.4)',
		selectedBorder: BASE_COLORS.primary500,
		selectedIcon: BASE_COLORS.primary500,
		selectedText: BASE_COLORS.white,
		emptyBackground: 'transparent',
		emptyBorder: BASE_COLORS.neutral500,
		emptyIcon: BASE_COLORS.neutral300,
		emptyText: BASE_COLORS.neutral300,
		clearButtonIcon: BASE_COLORS.neutral200,
	},

	UserAvatarGroup: {
		border: BASE_COLORS.neutral700,
		background: BASE_COLORS.neutral700,
	},

	galleryTab: {
		tertiary: BASE_COLORS.neutral300,
		secondary: BASE_COLORS.neutral200,
		timerText: BASE_COLORS.secondary500,
		itemBackground: BASE_COLORS.neutral900,
		itemBorder: BASE_COLORS.neutral200,
	},

	invitationManagement: {
		titleText: BASE_COLORS.neutral50,
		invitedTextGradient: BASE_COLORS.orangeGradient,
		acceptButtonBackground: BASE_COLORS.primary600,
		declineButtonBackground: BASE_COLORS.error500,
		declineButtonBackgroundDisabled: BASE_COLORS.neutral600,
	},

	skeletonEventDetails: {
		missionCardBackground: BASE_COLORS.neutral900,
	},

	card: {
		background: BASE_COLORS.neutral900,
		border: BASE_COLORS.neutral500,
		secondary: BASE_COLORS.neutral200,
	},

	guestItemBadge: {
		host: BASE_COLORS.primary500,
		accepted: BASE_COLORS.success500,
		pending: BASE_COLORS.warning500,
		declined: BASE_COLORS.error500,
		text: BASE_COLORS.white,
	},

	inviteGuestItem: {
		background: BASE_COLORS.neutral800,
		removeIcon: BASE_COLORS.white,
	},

	invitePeopleModal: {
		contactBadgeBg: BASE_COLORS.neutral400,
		contactBadgeText: BASE_COLORS.white,
	},

	notification: {
		background: BASE_COLORS.neutral900,
		unreadBackground: 'rgba(255, 117, 24, 0.08)',
		border: BASE_COLORS.neutral500,
		text: BASE_COLORS.white,
		textSecondary: BASE_COLORS.neutral200,
		time: BASE_COLORS.neutral300,
		unreadDot: BASE_COLORS.primary500,
		badge: BASE_COLORS.error500,
		emptyStateIcon: BASE_COLORS.neutral400,
		emptyStateText: BASE_COLORS.neutral200,
		emptyStateSubtext: BASE_COLORS.neutral300,
		sectionHeaderText: BASE_COLORS.neutral300,
		sectionHeaderBackground: BASE_COLORS.neutral800,
	},

	photoPromptItem: {
		background: BASE_COLORS.neutral900,
		iconCircleCompleted: BASE_COLORS.success600,
		iconCirclePending: BASE_COLORS.primary500,
		iconCircleError: BASE_COLORS.error600,
		iconTextSuccess: BASE_COLORS.neutral50,
		iconTextError: BASE_COLORS.neutral50,
		iconCircleIncomplete: BASE_COLORS.neutral600,
		iconIncomplete: BASE_COLORS.neutral300,
		placeholderBackground: BASE_COLORS.neutral600,
		placeholderBorder: BASE_COLORS.neutral400,
		usersListBackground: BASE_COLORS.neutral800,
	},

	calendarActivity: {
		background: BASE_COLORS.neutral900,
		weekDayText: BASE_COLORS.neutral300,
		dayTextCurrentMonth: BASE_COLORS.neutral200,
		dayTextOtherMonth: BASE_COLORS.neutral200,
		textOnSelected: BASE_COLORS.white,
		gradient: BASE_COLORS.orangeGradient,
	},

	editEvent: {
		cardBackround: BASE_COLORS.neutral900,
	},
	actionOption: {
		backgroundSheet: BASE_COLORS.neutral800,
		backgroundSheetPressed: BASE_COLORS.neutral600,
		backgroundSurface: BASE_COLORS.neutral700,
		backgroundSurfacePressed: BASE_COLORS.neutral600,
		backgroundSelected: BASE_COLORS.primary500,
		textSelected: BASE_COLORS.neutral50,
	},
	photoPreview: {
		headerCardBg: BASE_COLORS.overlayOpacity,
	},
} as const;
