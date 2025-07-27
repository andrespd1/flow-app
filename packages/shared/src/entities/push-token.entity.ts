import { TokenPlatform } from '../enums';

// Base PushToken entity matching Prisma schema
export interface PushToken {
	id: string;
	userId: string;
	token: string;
	platform: TokenPlatform;
	active: boolean;
	createdAtUtc: string;
	updatedAtUtc: string;
}