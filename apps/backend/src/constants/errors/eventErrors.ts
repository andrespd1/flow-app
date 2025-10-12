/**
 * Event-specific error messages
 */

export const EVENT_ERRORS = {
	NOT_FOUND: 'Event not found',
	NOT_AUTHORIZED: 'Not authorized to access this event',
	TITLE_REQUIRED: 'Event title is required',
	TITLE_TOO_LONG: 'Event title must be less than 100 characters',
	START_DATE_FUTURE: 'Event start date must be in the future',
	END_DATE_AFTER_START: 'Event end date must be after start date',
	CANNOT_UPDATE_CANCELLED: 'Cannot update cancelled or completed events',
	CANNOT_DELETE_ONGOING: 'Cannot delete ongoing event',
	CANNOT_SET_CANCELLED: 'Cannot set status to cancelled. Use delete endpoint to cancel events',
	CANNOT_REVERT_TO_DRAFT: 'Cannot change published event back to draft status',
	USE_REJECT_INVITATION: 'Use reject invitation to decline upcoming events',
	CANNOT_REMOVE_EVENT: 'Cannot remove this event',
	INVALID_STATUS_FOR_DELETION: 'Invalid event status for deletion',
	LOCATION_NAME_REQUIRED: 'Location name is required',
	LOCATION_COORDINATES_REQUIRED: 'Location coordinates are required',
	TIMEZONE_REQUIRED: 'Timezone is required for creating the event',
	NO_DATA_TO_UPDATE: 'There is no valid data to update the event',
	ONLY_HOST_CAN_DELETE_EVENT: 'Only the host of the event can perform this action',
	CANNOT_DELETE_CANCELLED: 'Cannot delete cancelled event',
	CANNOT_DELETE_COMPLETED: 'Cannot delete completed events, there are still participants',
	INVITATION_NOT_FOUND: 'Invitation not found or not eligible for removal',
	PARTICIPATION_ALREADY_REMOVED: 'Participation has already been removed from this event',
	CANNOT_REMOVE_FROM_UPCOMING: 'Cannot remove participation from upcoming events. Use reject invitation instead',
	ONLY_COMPLETED_EVENTS_REMOVABLE: 'Can only remove participation from completed events',
	CREATOR_MUST_REMOVE_PARTICIPATION_FIRST: 'Creator must remove their participation before deleting the event',
} as const;
