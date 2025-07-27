// Base WeatherCache entity matching Prisma schema
export interface WeatherCache {
	id: string;
	eventId: string;
	lat: number; // Decimal from Prisma
	lng: number; // Decimal from Prisma
	eventDateUtc: string;
	fetchedAtUtc: string;
	data: any; // JSON field
}