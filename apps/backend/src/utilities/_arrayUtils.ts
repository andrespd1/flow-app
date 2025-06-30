/**
 * Shuffles an array using the Fisher-Yates (Knuth) shuffle algorithm.
 * This algorithm provides a uniform random distribution, meaning each possible
 * permutation of the array has an equal probability of occurring.
 * 
 * The function creates a copy of the original array, so the input array is not modified.
 * 
 * @template T The type of elements in the array
 * @param array The array to shuffle
 * @returns A new array with the same elements in random order
 * 
 * @example
 * ```typescript
 * const numbers = [1, 2, 3, 4, 5];
 * const shuffled = shuffleArray(numbers);
 * console.log(numbers);   // [1, 2, 3, 4, 5] (unchanged)
 * console.log(shuffled);  // [3, 1, 5, 2, 4] (random order)
 * ```
 * 
 * @example
 * ```typescript
 * const participants = [
 *   { id: '1', name: 'Alice' },
 *   { id: '2', name: 'Bob' },
 *   { id: '3', name: 'Charlie' }
 * ];
 * const randomOrder = shuffleArray(participants);
 * // Ensures fair distribution when assigning tasks or perspectives
 * ```
 */
export function shuffleArray<T>(array: T[]): T[] {
	const shuffled = [...array];
	
	// Fisher-Yates shuffle algorithm
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
	}
	
	return shuffled;
}