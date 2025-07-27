// Base UserEventRemoval entity matching Prisma schema
export interface UserEventRemoval {
	id: string;
	userId: string;
	eventId: string;
	removedAtUtc: string;
}