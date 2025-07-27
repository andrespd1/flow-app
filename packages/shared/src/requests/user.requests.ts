export interface UpdateProfileRequestBody {
	name?: string;
	language?: string;
	timezone?: string; // IANA timezone identifier (e.g., "America/Bogota", "Europe/London")
}
