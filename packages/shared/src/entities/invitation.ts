import { InvitationStatus } from '../enums';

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
		coverPhotoUrl: string | null;
	};
}