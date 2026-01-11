import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

type NetworkStateListener = (state: { isOnline: boolean; wasOffline: boolean }) => void;

class NetworkManager {
	private readonly listeners: Set<NetworkStateListener> = new Set();
	private currentState: { isOnline: boolean } = { isOnline: true };
	private reconnectTimeout: NodeJS.Timeout | null = null;
	private initialized = false;
	private unsubscribeNetInfo?: () => void;

	/**
	 * Initialize network monitoring
	 */
	initialize(): void {
		if (this.initialized) return;

		this.unsubscribeNetInfo = NetInfo.addEventListener(this.handleNetworkChange);
		this.initialized = true;
	}

	/**
	 * Handle network state changes from NetInfo
	 */
	private readonly handleNetworkChange = (state: NetInfoState): void => {
		const wasOffline = !this.currentState.isOnline;
		const isOnline = state.isConnected === true && state.isInternetReachable === true;

		this.currentState = { isOnline };

		// Debounce reconnection events to avoid rapid flapping
		if (wasOffline && isOnline) {
			if (this.reconnectTimeout) {
				clearTimeout(this.reconnectTimeout);
			}

			this.reconnectTimeout = setTimeout(() => {
				this.notifyListeners({ isOnline, wasOffline: true });
			}, 500);
		} else {
			this.notifyListeners({ isOnline, wasOffline: false });
		}
	};

	/**
	 * Notify all registered listeners of network state change
	 */
	private notifyListeners(state: { isOnline: boolean; wasOffline: boolean }): void {
		this.listeners.forEach((listener) => {
			try {
				listener(state);
			} catch (error) {
				console.error('Error in network state listener:', error);
			}
		});
	}

	/**
	 * Subscribe to network state changes
	 * @returns Unsubscribe function
	 */
	subscribe(listener: NetworkStateListener): () => void {
		this.listeners.add(listener);

		return () => {
			this.listeners.delete(listener);
		};
	}

	/**
	 * Get current network state
	 */
	async getCurrentState(): Promise<{ isOnline: boolean }> {
		const state = await NetInfo.fetch();
		const isOnline = state.isConnected === true && state.isInternetReachable === true;
		return { isOnline };
	}

	/**
	 * Check if currently online
	 */
	isOnline(): boolean {
		return this.currentState.isOnline;
	}

	/**
	 * Cleanup (for testing)
	 */
	destroy(): void {
		if (this.reconnectTimeout) {
			clearTimeout(this.reconnectTimeout);
		}
		if (this.unsubscribeNetInfo) {
			this.unsubscribeNetInfo();
			this.unsubscribeNetInfo = undefined;
		}
		this.listeners.clear();
		this.initialized = false;
	}
}

export const networkManager = new NetworkManager();
