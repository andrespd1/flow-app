import { useMemo, useState, useCallback } from 'react';
import { useEventDetails } from '../EventDetailsContext';
import { EventStatus, InvitationStatus } from '@flow/shared';
import { View } from 'react-native';
import UpcomingGalleryView from '../components/Gallery/UpcomingGalleryView';
import ActiveGalleryView from '../components/Gallery/ActiveGalleryView';
import InvitationManagementView from '../components/Gallery/InvitationManagementView';
import GridView from '../components/Gallery/GridView';
import MissionsBottomSheet from '../components/Gallery/MissionsBottomSheet';
import ImageCarousel from '@src/components/ImageCarousel';
import { useAuth } from '@src/contexts/AuthContext';
import { useGalleryNavigation } from '../hooks/useGalleryNavigation';
import { Stack } from '@src/components';

const GalleryTab = () => {
	const { details, guests, gallery, initialIndex, initialPov, onPipDragStart, onPipDragEnd } = useEventDetails();
	const { user: currentUser } = useAuth();

	const currentUserGuest = useMemo(() => {
		if (!guests?.users || !currentUser?.id) return null;
		return guests.users.find((guest) => guest.id === currentUser.id);
	}, [guests?.users, currentUser?.id]);

	const isPendingInvitation = currentUserGuest?.invitationStatus === InvitationStatus.PENDING;

	const { currentView, submissionIndex, pov, navigateToCarousel, navigateToMissions } = useGalleryNavigation({
		eventStatus: details?.status,
		hasSubmissions: (gallery?.submissions?.length ?? 0) > 0,
		isPendingInvitation,
		initialIndex,
		initialPov,
	});

	const [isMissionsSheetOpen, setIsMissionsSheetOpen] = useState(false);

	// Determine what to show based on current view
	const showMissionsView = currentView === 'missions';

	// Memoize carousel images to prevent recreation on every render
	const carouselImages = useMemo(() => {
		if (!gallery?.submissions) return [];

		return gallery.submissions.map((submission) => ({
			front: submission.frontUrl,
			rear: submission.rearUrl,
			prompt:
				currentView === 'carousel'
					? {
							profilePictureUrl: submission.submittedBy.profilePictureUrl,
							takenBy: submission.submittedBy.name,
							takenAt: submission.submittedAt,
							description: submission.photoPromptTitle,
						}
					: undefined,
		}));
	}, [gallery?.submissions, currentView]);

	// Handler for carousel prompt press based on event status
	const handlePromptPress = useCallback(() => {
		if (details?.status === EventStatus.ACTIVE) {
			navigateToMissions();
		} else {
			setIsMissionsSheetOpen(true);
		}
	}, [details?.status, navigateToMissions]);

	// Render invitation management view (this is the only exclusive view)
	if (isPendingInvitation && currentUserGuest) {
		return (
			<View>
				<InvitationManagementView invitationId={currentUserGuest.invitationId} />
			</View>
		);
	}

	// Render all views but toggle visibility to keep components mounted
	return (
		<View style={{ flex: 1, position: 'relative' }}>
			{/* Gallery views (Missions) - positioned behind when hidden */}
			{showMissionsView && (
				<View>
					{details?.status === EventStatus.UPCOMING && (
						<UpcomingGalleryView details={details} guests={guests} />
					)}
					{details?.status === EventStatus.ACTIVE && gallery && guests && (
						<ActiveGalleryView
							gallery={gallery}
							details={details}
							guests={guests}
							currentUserId={currentUser?.id}
							eventId={details.id}
							onSubmissionSelect={(submissionId) => {
								const index = gallery.submissions?.findIndex((s) => s.id === submissionId);
								if (index !== undefined && index !== -1) {
									navigateToCarousel(index, 'front');
								}
							}}
						/>
					)}
				</View>
			)}

			{/* Image Carousel - positioned on top when visible */}
			{!showMissionsView && (
				<Stack gap="3xl">
					{Boolean(gallery?.submissions?.length) && (
						<ImageCarousel
							images={carouselImages}
							initialIndex={submissionIndex}
							initialPov={pov}
							onPromptPress={handlePromptPress}
							onPipDragStart={onPipDragStart}
							onPipDragEnd={onPipDragEnd}
						/>
					)}

					{/* Grid View - positioned on top when visible */}
					{!!gallery?.submissions?.length && (
						<GridView
							gallery={gallery}
							onNavigateToCarousel={navigateToCarousel}
							onOpenMissions={() => setIsMissionsSheetOpen(true)}
						/>
					)}
				</Stack>
			)}

			{/* Missions Bottom Sheet */}
			{gallery?.photoPrompts && (
				<MissionsBottomSheet
					visible={isMissionsSheetOpen}
					onClose={() => setIsMissionsSheetOpen(false)}
					eventName={details?.title ?? ''}
					photoPrompts={gallery?.photoPrompts}
					submissions={gallery?.submissions}
				/>
			)}
		</View>
	);
};
export default GalleryTab;
