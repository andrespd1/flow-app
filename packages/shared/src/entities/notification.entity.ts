import { NotificationType } from '../enums';

// Base Notification entity matching Prisma schema
export interface Notification {
	id: string;
	userId: string;
	eventId: string | null;
	type: NotificationType;
	title: string;
	body: string;
	data: any
	scheduledForUtc: string | null;
	sentAtUtc: string | null;
	readAtUtc: string | null;
	createdAtUtc: string;
}