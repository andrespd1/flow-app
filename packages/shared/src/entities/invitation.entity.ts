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
