/**
 * Converts a camelCase string to snake_case
 */
export function camelToSnakeCase(str: string): string {
	return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}

/**
 * Converts an object with camelCase keys to snake_case keys
 */
export function objectCamelToSnakeCase<T extends Record<string, any>>(
	obj: T,
): Record<string, any> {
	const converted: Record<string, any> = {};
	
	for (const [key, value] of Object.entries(obj)) {
		const snakeKey = camelToSnakeCase(key);
		converted[snakeKey] = value;
	}
	
	return converted;
}