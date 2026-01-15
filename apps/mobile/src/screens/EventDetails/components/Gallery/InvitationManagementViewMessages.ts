import { defineMessages } from 'react-intl';

const SCOPE = 'flow.screens.EventDetails.InvitationManagement';

export default defineMessages({
	title: {
		id: `${SCOPE}.title`,
		defaultMessage: "You're invited!",
	},
	subtitle: {
		id: `${SCOPE}.subtitle`,
		defaultMessage: 'Join the crew?',
	},
	description: {
		id: `${SCOPE}.description`,
		defaultMessage: 'Accept to participate in photo missions and capture moments with everyone',
	},
	hostedBy: {
		id: `${SCOPE}.hostedBy`,
		defaultMessage: 'Hosted by',
	},
	acceptButton: {
		id: `${SCOPE}.acceptButton`,
		defaultMessage: 'Accept invitation',
	},
	declineButton: {
		id: `${SCOPE}.declineButton`,
		defaultMessage: 'Decline',
	},
	canLeaveAnytime: {
		id: `${SCOPE}.canLeaveAnytime`,
		defaultMessage: 'You can leave any time later',
	},
	declineModalTitle: {
		id: `${SCOPE}.declineModalTitle`,
		defaultMessage: 'Decline this invitation?',
	},
	declineModalDescription: {
		id: `${SCOPE}.declineModalDescription`,
		defaultMessage:
			"You won't be able to participate in photo missions or see event photos. You can ask the host to invite you again later.",
	},
	declineModalConfirm: {
		id: `${SCOPE}.declineModalConfirm`,
		defaultMessage: 'Decline',
	},
	declineModalCancel: {
		id: `${SCOPE}.declineModalCancel`,
		defaultMessage: 'Go back',
	},
	acceptSuccessTitle: {
		id: `${SCOPE}.acceptSuccessTitle`,
		defaultMessage: 'Invitation accepted!',
	},
	acceptSuccessMessage: {
		id: `${SCOPE}.acceptSuccessMessage`,
		defaultMessage: 'You can now participate in this event.',
	},
	acceptErrorMessage: {
		id: `${SCOPE}.acceptErrorMessage`,
		defaultMessage: 'Failed to accept invitation. Please try again.',
	},
	declineSuccessTitle: {
		id: `${SCOPE}.declineSuccessTitle`,
		defaultMessage: 'Invitation declined',
	},
	declineSuccessMessage: {
		id: `${SCOPE}.declineSuccessMessage`,
		defaultMessage: 'You have declined the invitation.',
	},
	declineErrorMessage: {
		id: `${SCOPE}.declineErrorMessage`,
		defaultMessage: 'Failed to decline invitation. Please try again.',
	},
	errorTitle: {
		id: `${SCOPE}.errorTitle`,
		defaultMessage: 'Error',
	},
	peopleReadyCountZero: {
		id: `${SCOPE}.peopleReadyCountZero`,
		defaultMessage: 'Be the first one ready',
	},
	peopleReadyCountSingular: {
		id: `${SCOPE}.peopleReadyCountSingular`,
		defaultMessage: '1 person is ready to capture moments',
	},
	peopleReadyCountPlural: {
		id: `${SCOPE}.peopleReadyCountPlural`,
		defaultMessage: '{count} people are ready to capture moments',
	},
	locationNotAvailable: {
		id: `${SCOPE}.locationNotAvailable`,
		defaultMessage: 'Location not available',
	},
});
