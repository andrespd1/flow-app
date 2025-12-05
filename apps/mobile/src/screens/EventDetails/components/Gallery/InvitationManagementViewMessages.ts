import { defineMessages } from 'react-intl';

const scope = 'flow.eventDetails.invitationManagement';

export default defineMessages({
	title: {
		id: `${scope}.title`,
		defaultMessage: "You're invited!",
	},
	subtitle: {
		id: `${scope}.subtitle`,
		defaultMessage: 'Join the crew?',
	},
	description: {
		id: `${scope}.description`,
		defaultMessage: 'Accept to participate in photo missions and capture moments with everyone',
	},
	hostedBy: {
		id: `${scope}.hostedBy`,
		defaultMessage: 'Hosted by',
	},
	acceptButton: {
		id: `${scope}.acceptButton`,
		defaultMessage: 'Accept invitation',
	},
	declineButton: {
		id: `${scope}.declineButton`,
		defaultMessage: 'Decline',
	},
	canLeaveAnytime: {
		id: `${scope}.canLeaveAnytime`,
		defaultMessage: 'You can leave any time later',
	},
	declineModalTitle: {
		id: `${scope}.declineModalTitle`,
		defaultMessage: 'Decline this invitation?',
	},
	declineModalDescription: {
		id: `${scope}.declineModalDescription`,
		defaultMessage: "You won't be able to participate in photo missions or see event photos. You can ask the host to invite you again later.",
	},
	declineModalConfirm: {
		id: `${scope}.declineModalConfirm`,
		defaultMessage: 'Decline',
	},
	declineModalCancel: {
		id: `${scope}.declineModalCancel`,
		defaultMessage: 'Go back',
	},
	acceptSuccessTitle: {
		id: `${scope}.acceptSuccessTitle`,
		defaultMessage: 'Invitation accepted!',
	},
	acceptSuccessMessage: {
		id: `${scope}.acceptSuccessMessage`,
		defaultMessage: 'You can now participate in this event.',
	},
	acceptErrorMessage: {
		id: `${scope}.acceptErrorMessage`,
		defaultMessage: 'Failed to accept invitation. Please try again.',
	},
	declineSuccessTitle: {
		id: `${scope}.declineSuccessTitle`,
		defaultMessage: 'Invitation declined',
	},
	declineSuccessMessage: {
		id: `${scope}.declineSuccessMessage`,
		defaultMessage: 'You have declined the invitation.',
	},
	declineErrorMessage: {
		id: `${scope}.declineErrorMessage`,
		defaultMessage: 'Failed to decline invitation. Please try again.',
	},
	errorTitle: {
		id: `${scope}.errorTitle`,
		defaultMessage: 'Error',
	},
	peopleReadyCountZero: {
		id: `${scope}.peopleReadyCountZero`,
		defaultMessage: 'Be the first one ready',
	},
	peopleReadyCountSingular: {
		id: `${scope}.peopleReadyCountSingular`,
		defaultMessage: '1 person is ready to capture moments',
	},
	peopleReadyCountPlural: {
		id: `${scope}.peopleReadyCountPlural`,
		defaultMessage: '{count} people are ready to capture moments',
	},
	locationNotAvailable: {
		id: `${scope}.locationNotAvailable`,
		defaultMessage: 'Location not available',
	},
});
