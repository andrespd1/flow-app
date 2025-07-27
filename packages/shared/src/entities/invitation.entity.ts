import { InvitationStatus } from '../enums';

// Base Invitation entity matching Prisma schema
export interface Invitation {
	id: string;
	eventId: string;
	invitedUserId: string;
	inviterUserId: string;
	status: InvitationStatus;
	attempts: number;
	lastAttemptSentAtUtc: string;
	respondedAtUtc: string | null;
	createdAtUtc: string;
}

// Invitation list types (for invitation management)
export interface InvitationListItem {
	id: string;
	status: InvitationStatus;
	respondedAt: string | null;
	createdAt: string;
	inviter: {
		name: string;
		profilePhotoUrl: string | null;
	};
	event: {
		id: string;
		title: string;
		startDate: string;
		locationName: string | null;
	};
}