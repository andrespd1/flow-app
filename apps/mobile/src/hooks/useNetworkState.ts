import { useEffect, useState } from 'react';
import { networkManager } from '@src/services/network/networkManager';

export interface NetworkState {
	isOnline: boolean;
	isOffline: boolean;
	wasOffline: boolean;
}

export function useNetworkState(): NetworkState {
	const [state, setState] = useState<NetworkState>({
		isOnline: networkManager.isOnline(),
		isOffline: !networkManager.isOnline(),
		wasOffline: false,
	});

	useEffect(() => {
		const unsubscribe = networkManager.subscribe(({ isOnline, wasOffline }) => {
			setState({
				isOnline,
				isOffline: !isOnline,
				wasOffline,
			});
		});

		return unsubscribe;
	}, []);

	return state;
}
