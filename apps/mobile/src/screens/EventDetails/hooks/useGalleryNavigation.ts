import { useState, useCallback, useMemo } from 'react';
import { EventStatus } from '@flow/shared';

export type GalleryView = 'missions' | 'carousel' | 'grid';
export type POV = 'front' | 'rear';

interface UseGalleryNavigationParams {
	eventStatus?: EventStatus;
	hasSubmissions: boolean;
	isPendingInvitation: boolean;
}

interface NavigationState {
	currentView: GalleryView;
	submissionIndex: number;
	pov: POV;
}

export const useGalleryNavigation = ({
	eventStatus,
	hasSubmissions,
	isPendingInvitation,
}: UseGalleryNavigationParams) => {
	// Determine initial view based on event status and conditions
	const initialView = useMemo((): GalleryView => {
		// Priority 1: Pending invitation always shows missions
		if (isPendingInvitation) {
			return 'missions';
		}

		// Priority 2: Completed events with submissions start on carousel
		if (eventStatus === EventStatus.COMPLETED && hasSubmissions) {
			return 'carousel';
		}

		// Default: All other cases show missions
		return 'missions';
	}, [eventStatus, hasSubmissions, isPendingInvitation]);

	const [navigationState, setNavigationState] = useState<NavigationState>({
		currentView: initialView,
		submissionIndex: 0,
		pov: 'front',
	});

	const navigateToCarousel = useCallback((submissionIndex: number, pov: POV) => {
		setNavigationState({
			currentView: 'carousel',
			submissionIndex,
			pov,
		});
	}, []);

	const navigateToGrid = useCallback(() => {
		setNavigationState((prev) => ({
			...prev,
			currentView: 'grid',
		}));
	}, []);

	const navigateToMissions = useCallback(() => {
		setNavigationState((prev) => ({
			...prev,
			currentView: 'missions',
		}));
	}, []);

	return {
		currentView: navigationState.currentView,
		submissionIndex: navigationState.submissionIndex,
		pov: navigationState.pov,
		navigateToCarousel,
		navigateToGrid,
		navigateToMissions,
	};
};
