export interface LocationPlace {
	id: string; // Google placeId
	displayName: string;
	formattedAddress: string | null;
	shortFormattedAddress: string | null;
	latitude: number;
	longitude: number;
	city: string | null;
	state: string | null;
	country: string;
	countryCode: string;
	neighborhood: string | null;
	placeTypes: string[];
	primaryType: string | null;
	fetchedAtUtc: string;
	updatedAtUtc: string;
}
