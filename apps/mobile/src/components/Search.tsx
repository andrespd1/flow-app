import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Icon, LoadingDots, Stack, Text } from './base';
import { useTheme } from '@src/theme';
import { defineMessages, useIntl } from 'react-intl';

// Generic search response interface
interface SearchResponse<T> {
	success: boolean;
	data?: T[];
	error?: string;
}

// Generic search component props
interface SearchProps<T> {
	placeholder: string;
	onSearch: (query: string, signal: AbortSignal) => Promise<SearchResponse<T>>;
	onSelect: (item: T) => void;
	renderItem: (item: T) => React.ReactNode;
	getItemKey: (item: T) => string;
	getDisplayText: (item: T) => string;
	debounceMs?: number;
	minQueryLength?: number;
	maxVisibleResults?: number;
	emptyStateMessage?: string;
	persistResultsOnBlur?: boolean;
	clearOnFocus?: boolean;
	error?: string;
}

// Internal search state
interface SearchState<T> {
	query: string;
	results: T[];
	isLoading: boolean;
	error: string | null;
	showResults: boolean;
	selectedItem: T | null;
	displayText: string;
}

// Custom hook for search logic
function useSearch<T>(
	searchFn: (query: string, signal: AbortSignal) => Promise<SearchResponse<T>>,
	options: {
		debounceMs: number;
		minQueryLength: number;
		maxVisibleResults: number;
	},
) {
	const [state, setState] = useState<SearchState<T>>({
		query: '',
		results: [],
		isLoading: false,
		error: null,
		showResults: false,
		selectedItem: null,
		displayText: '',
	});

	const abortControllerRef = useRef<AbortController | null>(null);
	const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

	const performSearch = useCallback(
		async (query: string) => {
			// Cancel any ongoing request
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}

			// Create new abort controller
			const abortController = new AbortController();
			abortControllerRef.current = abortController;

			setState((prev) => ({ ...prev, isLoading: true, error: null }));

			try {
				const response = await searchFn(query, abortController.signal);

				// Only update if this request wasn't aborted
				if (!abortController.signal.aborted) {
					if (response.success && response.data) {
						setState((prev) => ({
							...prev,
							results: response.data || [],
							isLoading: false,
							showResults: true,
							error: null,
						}));
					} else {
						setState((prev) => ({
							...prev,
							results: [],
							isLoading: false,
							showResults: false,
							error: response.error || 'Search failed',
						}));
					}
				}
			} catch (error: any) {
				// Only update if this request wasn't aborted
				if (!abortController.signal.aborted) {
					setState((prev) => ({
						...prev,
						results: [],
						isLoading: false,
						showResults: false,
						error: error.name === 'AbortError' ? null : 'Search failed',
					}));
				}
			}
		},
		[searchFn],
	);

	const handleQueryChange = useCallback(
		(newQuery: string) => {
			setState((prev) => ({
				...prev,
				query: newQuery,
				displayText: newQuery, // Update display text as user types
				showResults: false, // Hide results immediately when typing
				selectedItem: null, // Clear selection when typing
			}));

			// Clear existing timeout
			if (debounceTimeoutRef.current) {
				clearTimeout(debounceTimeoutRef.current);
			}

			// Cancel current request
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
				setState((prev) => ({ ...prev, isLoading: false }));
			}

			// Clear results if query is too short
			if (newQuery.length < options.minQueryLength) {
				setState((prev) => ({
					...prev,
					results: [],
					showResults: false,
					error: null,
					isLoading: false,
				}));
				return;
			}

			// Set new timeout for search
			debounceTimeoutRef.current = setTimeout(() => {
				performSearch(newQuery);
			}, options.debounceMs);
		},
		[performSearch, options.debounceMs, options.minQueryLength],
	);

	const selectItem = useCallback((item: T, getDisplayText: (item: T) => string) => {
		const displayText = getDisplayText(item);
		setState((prev) => ({
			...prev,
			selectedItem: item,
			displayText,
			showResults: false,
		}));
	}, []);

	const clearSearch = useCallback(() => {
		// Cancel any ongoing operations
		if (debounceTimeoutRef.current) {
			clearTimeout(debounceTimeoutRef.current);
			debounceTimeoutRef.current = null;
		}

		if (abortControllerRef.current) {
			abortControllerRef.current.abort();
			abortControllerRef.current = null;
		}

		// Reset state to initial values
		setState({
			query: '',
			results: [],
			isLoading: false,
			error: null,
			showResults: false,
			selectedItem: null,
			displayText: '',
		});
	}, []);

	// Cleanup on unmount
	useEffect(() => {
		return () => {
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}
			if (debounceTimeoutRef.current) {
				clearTimeout(debounceTimeoutRef.current);
			}
		};
	}, []);

	return {
		state,
		handleQueryChange,
		selectItem,
		clearSearch,
		hideResults: () => setState((prev) => ({ ...prev, showResults: false })),
		showResults: () => setState((prev) => ({ ...prev, showResults: true })),
	};
}

const INPUT_DIMENSIONS = {
	borderRadius: 12,
	minHeight: 56,
	fontSize: 16,
	maxWidth: 400,
} as const;

const INPUT_SHADOW_CONFIG = {
	shadowOffset: { width: 0, height: 2 },
	shadowRadius: 6,
	focusOpacity: 0.3,
	focusElevation: 4,
} as const;

const OVERLAY_MARGIN_TOP = -12;
const OVERLAY_BASE_PADDING = 16;
const OVERLAY_TOP_PADDING_WITH_OFFSET = OVERLAY_BASE_PADDING + Math.abs(OVERLAY_MARGIN_TOP);

const overlayStyles = StyleSheet.create({
	base: {
		position: 'absolute',
		top: '100%',
		left: 0,
		right: 0,
		marginTop: OVERLAY_MARGIN_TOP,
		borderBottomRightRadius: INPUT_DIMENSIONS.borderRadius,
		borderBottomLeftRadius: INPUT_DIMENSIONS.borderRadius,
		borderWidth: 1,
		zIndex: 10,
	},
	paddingWithOffset: {
		paddingTop: OVERLAY_TOP_PADDING_WITH_OFFSET,
		paddingBottom: OVERLAY_BASE_PADDING,
		paddingHorizontal: OVERLAY_BASE_PADDING,
	},
	paddingUniform: {
		padding: OVERLAY_BASE_PADDING,
	},
});

// Messages
const SCOPE = 'flow.components.Search';
const messages = defineMessages({
	emptyStateMessage: {
		id: `${SCOPE}.emptyStateMessage`,
		defaultMessage: 'No results found',
	},
});

function Search<T>({
	placeholder,
	onSearch,
	onSelect,
	renderItem,
	getItemKey,
	getDisplayText,
	debounceMs = 300,
	minQueryLength = 3,
	maxVisibleResults = 5,
	emptyStateMessage,
	persistResultsOnBlur = true,
	clearOnFocus = false,
	error,
}: Readonly<SearchProps<T>>) {
	const intl = useIntl();
	const { theme } = useTheme();

	const { state, handleQueryChange, selectItem, clearSearch, hideResults } = useSearch(onSearch, {
		debounceMs,
		minQueryLength,
		maxVisibleResults,
	});

	// Focus state management
	const [isFocused, setIsFocused] = useState(false);

	let borderColor: string = theme.colors.search.border;
	if (error) {
		borderColor = theme.colors.search.errorBorder;
	} else if (isFocused) {
		borderColor = theme.colors.search.focusBorder;
	}

	const shadowStyle = {
		shadowOpacity: isFocused && !error ? INPUT_SHADOW_CONFIG.focusOpacity : 0,
		elevation: isFocused && !error ? INPUT_SHADOW_CONFIG.focusElevation : 0,
	};

	// Event handlers (simple handlers - no useCallback needed per guide)
	const handleTextInputFocus = () => {
		setIsFocused(true);
		if (clearOnFocus && state.selectedItem) {
			handleQueryChange(state.query);
		}
	};

	const handleTextInputBlur = () => {
		setIsFocused(false);
		if (!persistResultsOnBlur) {
			setTimeout(() => hideResults(), 150);
		}
	};

	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					position: 'relative',
					maxWidth: INPUT_DIMENSIONS.maxWidth,
				},
				searchInput: {
					borderRadius: INPUT_DIMENSIONS.borderRadius,
					backgroundColor: theme.colors.search.background,
					borderWidth: 1,
					zIndex: 11,
					position: 'relative',
					shadowColor: theme.colors.search.activeShadow,
					shadowOffset: INPUT_SHADOW_CONFIG.shadowOffset,
					shadowRadius: INPUT_SHADOW_CONFIG.shadowRadius,
				},
				textInput: {
					flex: 1,
					fontSize: INPUT_DIMENSIONS.fontSize,
					padding: 0,
					margin: 0,
					textAlignVertical: 'center',
					includeFontPadding: false,
					color: theme.colors.search.text,
				},
				resultItem: {
					width: '100%',
					padding: 16,
					alignContent: 'center',
				},
				errorText: {
					color: theme.colors.search.errorText,
					marginTop: 4,
					paddingLeft: 16,
					fontSize: 14,
				},
			}),
		[theme],
	);

	return (
		<View style={styles.container}>
			{/* Search component */}
			<Stack
				direction="horizontal"
				style={{
					...styles.searchInput,
					borderColor,
					...shadowStyle,
				}}
				spacing={{ padding: 'xl' }}
				align="center"
				gap="md"
			>
				<Icon name="search" size={20} />
				<TextInput
					style={styles.textInput}
					placeholder={placeholder}
					placeholderTextColor={theme.colors.search.placeholder}
					value={state.displayText}
					onChangeText={handleQueryChange}
					onFocus={handleTextInputFocus}
					onBlur={handleTextInputBlur}
					returnKeyType="done"
				/>
				{!!state.displayText && (
					<Pressable onPress={clearSearch}>
						<Icon name="close-circle-outline" color={theme.colors.search.icon} />
					</Pressable>
				)}
			</Stack>
			{state.showResults && state.results.length > 0 && (
				<Stack
					style={{
						...overlayStyles.base,
						backgroundColor: theme.colors.search.optionsBackground,
						borderColor: theme.colors.search.border,
					}}
					spacing={{ paddingTop: 'lg' }}
					justify="center"
					gap={0}
				>
					{Array.from({ length: Math.min(maxVisibleResults, state.results.length) }).map((_, index) => {
						const item = state.results[index];
						const isLastItem = index === Math.min(maxVisibleResults, state.results.length) - 1;

						return (
							<Pressable
								key={getItemKey(item)}
								style={[
									styles.resultItem,
									{
										borderBottomWidth: isLastItem ? 0 : 1,
										borderColor: theme.colors.search.border,
									},
								]}
								onPress={() => {
									selectItem(item, getDisplayText);
									onSelect(item);
								}}
							>
								{renderItem(item)}
							</Pressable>
						);
					})}
				</Stack>
			)}
			{/* Loading state */}
			{state.isLoading && (
				<Stack
					style={{
						...overlayStyles.base,
						...overlayStyles.paddingWithOffset,
						backgroundColor: theme.colors.search.optionsBackground,
						borderColor: theme.colors.search.border,
					}}
					align="center"
					justify="center"
				>
					<LoadingDots color={theme.colors.search.placeholder} />
				</Stack>
			)}
			{/* Empty state */}
			{state.showResults &&
				!state.isLoading &&
				state.results.length === 0 &&
				state.query.length >= minQueryLength &&
				!state.error && (
					<Stack
						style={{
							...overlayStyles.base,
							...overlayStyles.paddingUniform,
							backgroundColor: theme.colors.search.optionsBackground,
							borderColor: theme.colors.search.border,
						}}
						align="center"
						justify="center"
					>
						<Text style={{ color: theme.colors.search.placeholder, fontSize: 14 }}>
							{emptyStateMessage || intl.formatMessage(messages.emptyStateMessage)}
						</Text>
					</Stack>
				)}

			{/* Error text display */}
			{!!error && !isFocused && !state.query && <Text style={styles.errorText}>{error}</Text>}
		</View>
	);
}
export default Search;
