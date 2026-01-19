/**
 * Converts a camelCase string to snake_case
 */
export function camelToSnakeCase(str: string): string {
	return str.replaceAll(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

/**
 * Converts an object with camelCase keys to snake_case keys
 */
export function objectCamelToSnakeCase<T extends Record<string, any>>(
	obj: T | undefined,
): Record<string, any> | null {
	if (!obj) return null;

	const converted: Record<string, any> = {};

	for (const [key, value] of Object.entries(obj)) {
		const snakeKey = camelToSnakeCase(key);
		converted[snakeKey] = value;
	}

	return converted;
}
