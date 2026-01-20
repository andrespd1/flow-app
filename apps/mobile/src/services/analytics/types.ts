/**
 * Analytics event types and properties
 */

import { OTPChannel } from '@flow/shared';

// ============================================================================
// ONBOARDING EVENTS
// ============================================================================

export type OnboardingStartedProperties = Record<string, never>;

export interface OnboardingPhoneSubmittedProperties {
	country_code: string;
	otp_channel: OTPChannel;
}

export interface OnboardingOtpSentProperties {
	otp_channel: OTPChannel;
}

export interface OnboardingOtpFailedProperties {
	error_type: string;
	otp_channel: OTPChannel;
}

export interface OnboardingOtpVerifiedProperties {
	attempt_count: number;
}

export interface OnboardingProfileCompletedProperties {
	has_profile_photo: boolean;
	username_length: number;
}

export interface OnboardingProfileFailedProperties {
	error_type: string;
}

export type OnboardingTermsAcceptedProperties = Record<string, never>;

export interface OnboardingCompletedProperties {
	total_time_seconds: number;
	had_errors: boolean;
}

// ============================================================================
// EVENT CREATION EVENTS
// ============================================================================

export interface EventCreationStepCompletedProperties {
	step_number: number;
	step_name: 'title' | 'date' | 'location' | 'details';
}

export interface EventCreationAbandonedProperties {
	last_step_number: number;
	had_title: boolean;
}

export interface EventCreatedProperties {
	event_id: string;
	event_type: string;
	has_description: boolean;
	has_location: boolean;
	duration_days: number;
}

export interface EventCreationFailedProperties {
	error_type: string;
}

export interface EventDeletedProperties {
	event_id: string;
	participant_count: number;
	photo_count: number;
}

export interface EventEditedProperties {
	event_id: string;
}

// ============================================================================
// PHOTO CAPTURE & UPLOAD EVENTS
// ============================================================================

export interface CameraOpenedProperties {
	event_id: string;
	photo_prompt_id: string;
}

export type CameraPermissionGrantedProperties = Record<string, never>;

export interface CameraPermissionDeniedProperties {
	denial_count: number;
}

export interface PhotoCapturedProperties {
	event_id: string;
	photo_prompt_id: string;
}

export interface PhotoAcceptedProperties {
	event_id: string;
	photo_prompt_id: string;
	is_online: boolean;
}

export interface PhotoDeclinedProperties {
	event_id: string;
	photo_prompt_id: string;
}

export interface PhotoUploadSucceededProperties {
	event_id: string;
	photo_prompt_id: string;
	upload_time_ms: number;
	was_queued: boolean;
	retry_count: number;
}

export interface PhotoUploadFailedProperties {
	event_id: string;
	photo_prompt_id: string;
	error_type: string;
	retry_count: number;
	was_queued: boolean;
}

export interface PhotoUploadQueuedProperties {
	event_id: string;
	photo_prompt_id: string;
	queue_size: number;
}

export interface PhotoUploadQueueProcessedProperties {
	queue_size: number;
	trigger: 'network_reconnect' | 'app_foreground' | 'manual';
}

// ============================================================================
// FEED & DISCOVERY EVENTS
// ============================================================================

export interface FeedViewedProperties {
	active_events_count: number;
	upcoming_events_count: number;
	past_events_count: number;
}

export interface FeedEventClickedProperties {
	event_id: string;
	event_status: 'active' | 'upcoming' | 'past';
	section: 'active_carousel' | 'upcoming_carousel' | 'past_list';
}

export type FeedRefreshedProperties = Record<string, never>;

// ============================================================================
// EVENT INTERACTION EVENTS
// ============================================================================

export interface EventDetailsViewedProperties {
	event_id: string;
	initial_tab: 'gallery' | 'details' | 'guests';
	user_role: 'creator' | 'invited' | 'participant';
}

export interface EventDetailsTabChangedProperties {
	event_id: string;
	to_tab: 'gallery' | 'details' | 'guests';
}

export interface EventPhotoPromptCompletedProperties {
	event_id: string;
	photo_prompt_id: string;
}

// ============================================================================
// INVITATION EVENTS
// ============================================================================

export interface InvitationSentProperties {
	event_id: string;
	recipient_count: number;
	recipient_type: 'user_id' | 'phone_number' | 'mixed';
}

export interface InvitationFailedProperties {
	event_id: string;
	error_type: string;
}

export interface EventRsvpRespondedProperties {
	event_id: string;
	response_type: 'accept' | 'decline' | 'remove';
}

// ============================================================================
// SESSION & HEALTH EVENTS
// ============================================================================

export interface AppOpenedProperties {
	is_fresh_launch: boolean;
	auth_state: 'authenticated' | 'onboarding' | 'logged_out';
}

export interface AppBackgroundedProperties {
	session_duration_seconds: number;
}

export interface AppCrashedProperties {
	error_message: string;
	screen_name: string;
}

export interface OfflineModeDetectedProperties {
	current_screen: string;
	queued_uploads_count: number;
}

export interface OnlineModeDetectedProperties {
	offline_duration_seconds: number;
	queued_uploads_count: number;
}

// ============================================================================
// USER PROPERTIES
// ============================================================================

export interface UserProperties {
	$name?: string;
	$username?: string;
	$phone?: string;
	$created?: string;
	language?: string;
	timezone?: string;
	has_profile_photo?: boolean;
}

// ============================================================================
// SUPER PROPERTIES (Global Context)
// ============================================================================

export interface SuperProperties {
	app_version: string;
	platform: 'mobile';
	os: 'ios' | 'android';
	os_version: string;
	device_model: string;
	device_locale: string;
	environment: 'development' | 'production';
}

// ============================================================================
// EVENT NAME + PROPERTIES MAPPING
// ============================================================================

/**
 * Mapping of analytics event names to their property types.
 * This enables type-safe tracking with a single track() method.
 */
export interface AnalyticsEventMap {
	// Onboarding events
	onboarding_started: OnboardingStartedProperties;
	onboarding_phone_submitted: OnboardingPhoneSubmittedProperties;
	onboarding_otp_sent: OnboardingOtpSentProperties;
	onboarding_otp_failed: OnboardingOtpFailedProperties;
	onboarding_otp_verified: OnboardingOtpVerifiedProperties;
	onboarding_profile_completed: OnboardingProfileCompletedProperties;
	onboarding_profile_failed: OnboardingProfileFailedProperties;
	onboarding_terms_accepted: OnboardingTermsAcceptedProperties;
	onboarding_completed: OnboardingCompletedProperties;

	// Event creation events
	event_creation_started: undefined;
	event_creation_step_completed: EventCreationStepCompletedProperties;
	event_creation_abandoned: EventCreationAbandonedProperties;
	event_created: EventCreatedProperties;
	event_creation_failed: EventCreationFailedProperties;
	event_deleted: EventDeletedProperties;
	event_edited: EventEditedProperties;

	// Photo capture & upload events
	camera_opened: CameraOpenedProperties;
	camera_permission_granted: CameraPermissionGrantedProperties;
	camera_permission_denied: CameraPermissionDeniedProperties;
	photo_captured: PhotoCapturedProperties;
	photo_accepted: PhotoAcceptedProperties;
	photo_declined: PhotoDeclinedProperties;
	photo_upload_succeeded: PhotoUploadSucceededProperties;
	photo_upload_failed: PhotoUploadFailedProperties;
	photo_upload_queued: PhotoUploadQueuedProperties;
	photo_upload_queue_processed: PhotoUploadQueueProcessedProperties;

	// Feed & discovery events
	feed_viewed: FeedViewedProperties;
	feed_event_clicked: FeedEventClickedProperties;
	feed_refreshed: FeedRefreshedProperties;

	// Event interaction events
	event_details_viewed: EventDetailsViewedProperties;
	event_details_tab_changed: EventDetailsTabChangedProperties;
	event_photo_prompt_completed: EventPhotoPromptCompletedProperties;

	// Invitation events
	invitation_sent: InvitationSentProperties;
	invitation_failed: InvitationFailedProperties;
	event_rsvp_responded: EventRsvpRespondedProperties;

	// Session & health events
	app_opened: AppOpenedProperties;
	app_backgrounded: AppBackgroundedProperties;
	app_crashed: AppCrashedProperties;
	offline_mode_detected: OfflineModeDetectedProperties;
	online_mode_detected: OnlineModeDetectedProperties;
}

/**
 * Union type of all analytics event names.
 * Enables autocomplete and type checking for event names.
 */
export type AnalyticsEventName = keyof AnalyticsEventMap;
