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
	ONLY_CREATOR_CAN_INVITE: 'Only the event creator can send invitations',
	CANNOT_SET_CANCELLED: 'Cannot set status to cancelled. Use delete endpoint to cancel events',
	CANNOT_REVERT_TO_DRAFT: 'Cannot change published event back to draft status',
	USE_REJECT_INVITATION: 'Use reject invitation to decline upcoming events',
	CANNOT_REMOVE_EVENT: 'Cannot remove this event',
	INVALID_STATUS_FOR_DELETION: 'Invalid event status for deletion',
	CANNOT_INVITE_TO_DRAFT: 'Cannot send invitations to draft events. Publish the event first',
	CANNOT_INVITE_TO_CANCELLED: 'Cannot send invitations to cancelled events',
	CANNOT_INVITE_TO_COMPLETED: 'Cannot send invitations to completed events',
	CANNOT_INVITE_TO_ACTIVE: 'Cannot send invitations to ongoing events',
	CANNOT_INVITE_TO_PAST: 'Cannot send invitations to past events',
	CANNOT_INVITE_TO_DELETED: 'Cannot send invitations to deleted events',
	TOO_MANY_INVITATIONS: 'Cannot send more than 100 invitations per event',
	EMPTY_INVITATION_LIST: 'Please provide at least one user ID or phone number to invite',
	LOCATION_NAME_REQUIRED: 'Locaton name is required',
	LOCATION_COORDINATES_REQUIRED: 'Location coordinates are required',
	TIMEZONE_REQUIRED: 'Timezone is required for creating the event'
} as const;