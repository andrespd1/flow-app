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

const GalleryTab = () => {
	const { details, guests, gallery, initialIndex, initialPov } = useEventDetails();
	const { user: currentUser } = useAuth();

	const currentUserGuest = useMemo(() => {
		if (!guests?.users || !currentUser?.id) return null;
		return guests.users.find((guest) => guest.id === currentUser.id);
	}, [guests?.users, currentUser?.id]);

	const isPendingInvitation = currentUserGuest?.invitationStatus === InvitationStatus.PENDING;

	const { currentView, submissionIndex, pov, navigateToCarousel, navigateToGrid, navigateToMissions } =
		useGalleryNavigation({
			eventStatus: details?.status,
			hasSubmissions: (gallery?.submissions?.length ?? 0) > 0,
			isPendingInvitation,
			initialIndex,
			initialPov,
		});

	const [isMissionsSheetOpen, setIsMissionsSheetOpen] = useState(false);

	// Determine what to show based on current view
	const showMissionsView = currentView === 'missions';
	const showCarouselView = currentView === 'carousel';
	const showGridView = currentView === 'grid';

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
			<View
				style={{
					flex: 1,
					opacity: showMissionsView ? 1 : 0,
					zIndex: showMissionsView ? 1 : 0,
				}}
				pointerEvents={showMissionsView ? 'auto' : 'none'}
			>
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

			{/* Image Carousel - positioned on top when visible */}
			{Boolean(gallery?.submissions?.length) && (
				<View
					style={{
						position: 'absolute',
						top: 0,
						left: 0,
						right: 0,
						bottom: 0,
						opacity: showCarouselView ? 1 : 0,
						zIndex: showCarouselView ? 1 : 0,
					}}
					pointerEvents={showCarouselView ? 'auto' : 'none'}
				>
					<ImageCarousel
						images={carouselImages}
						initialIndex={submissionIndex}
						initialPov={pov}
						onPromptPress={handlePromptPress}
						onGridClick={navigateToGrid}
					/>
				</View>
			)}

			{/* Grid View - positioned on top when visible */}
			{gallery && (
				<View
					style={{
						position: 'absolute',
						top: 0,
						left: 0,
						right: 0,
						bottom: 0,
						opacity: showGridView ? 1 : 0,
						zIndex: showGridView ? 1 : 0,
					}}
					pointerEvents={showGridView ? 'auto' : 'none'}
				>
					<GridView
						gallery={gallery}
						onNavigateToCarousel={navigateToCarousel}
						onOpenMissions={() => setIsMissionsSheetOpen(true)}
					/>
				</View>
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
