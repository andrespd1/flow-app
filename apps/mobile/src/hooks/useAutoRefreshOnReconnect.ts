import { useEffect, useRef } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { networkManager } from '@src/services/network/networkManager';
import { useNotification } from './useNotification';

export interface AutoRefreshOptions {
	message?: string;
	enabled?: boolean;
}

/**
 * Hook that automatically triggers a refetch callback when network reconnects
 * @param refetch - Callback to trigger on reconnection
 * @param options - Configuration options
 */
export function useAutoRefreshOnReconnect(
	refetch: () => void | Promise<void>,
	options: AutoRefreshOptions = {},
): void {
	const { message = 'Back online', enabled = true } = options;
	const { showSnackbar } = useNotification();
	const isFocused = useIsFocused();
	const refetchRef = useRef(refetch);

	// Keep refetch ref up to date
	useEffect(() => {
		refetchRef.current = refetch;
	}, [refetch]);

	useEffect(() => {
		if (!enabled || !isFocused) return;

		const unsubscribe = networkManager.subscribe(({ isOnline, wasOffline }) => {
			// Only trigger on reconnection while screen is focused
			if (isOnline && wasOffline) {
				Promise.resolve(refetchRef.current()).then(() => {
					showSnackbar(message, {
						type: 'success',
						duration: 2000,
					});
				});
			}
		});

		return unsubscribe;
	}, [enabled, isFocused, message, showSnackbar]);
}
