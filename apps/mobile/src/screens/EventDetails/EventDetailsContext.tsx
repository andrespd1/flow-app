import React, { createContext, useContext, useMemo } from 'react';
import { GetEventDetailsResponse } from '@flow/shared/responses';

export interface EventDetailsContextType {
	details: GetEventDetailsResponse['details'] | null;
	gallery: GetEventDetailsResponse['gallery'] | null;
	guests: GetEventDetailsResponse['guests'] | null;
	isLoading: boolean;
	error: string | null;
	refetch: () => Promise<void>;
	refreshToken: number;
	selectedTab: 'gallery' | 'details' | 'guests';
	setSelectedTab: (tab: 'gallery' | 'details' | 'guests') => void;
	openInviteModal: boolean;
	setOpenInviteModal: (open: boolean) => void;
	initialIndex?: number;
	initialPov?: 'front' | 'rear';
	onPipDragStart?: () => void;
	onPipDragEnd?: () => void;
}

interface EventDetailsProviderProps {
	children: React.ReactNode;
	value: EventDetailsContextType;
}

const EventDetailsContext = createContext<EventDetailsContextType | null>(null);

export const useEventDetails = () => {
	const context = useContext(EventDetailsContext);
	if (!context) {
		throw new Error('useEventDetails must be used within EventDetailsProvider');
	}
	return context;
};

export const EventDetailsProvider = ({ children, value }: EventDetailsProviderProps) => {
	const contextValue = useMemo(() => value, [value]);

	return <EventDetailsContext.Provider value={contextValue}>{children}</EventDetailsContext.Provider>;
};
