import { useMemo, useState, useCallback } from 'react';
import { useEventDetails } from '../EventDetailsContext';
import { EventStatus, InvitationStatus } from '@flow/shared';
import { View } from 'react-native';
import UpcomingGalleryView from '../components/Gallery/UpcomingGalleryView';
import ActiveGalleryView from '../components/Gallery/ActiveGalleryView';
import InvitationManagementView from '../components/Gallery/InvitationManagementView';
import ImageCarousel from '@src/components/ImageCarousel';
import { useAuth } from '@src/contexts/AuthContext';

const GalleryTab = () => {
	const { details, guests, gallery } = useEventDetails();
	const { user: currentUser } = useAuth();

	const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(null);

	const currentUserGuest = useMemo(() => {
		if (!guests?.users || !currentUser?.id) return null;
		return guests.users.find((guest) => guest.id === currentUser.id);
	}, [guests?.users, currentUser?.id]);

	const isPendingInvitation = currentUserGuest?.invitationStatus === InvitationStatus.PENDING;

	// Find selected submission and its index
	const selectedSubmissionData = useMemo(() => {
		if (!selectedSubmissionId || !gallery?.submissions) return null;

		const index = gallery.submissions.findIndex((s) => s.id === selectedSubmissionId);
		if (index === -1) return null;

		const submission = gallery.submissions[index];
		return { submission, index };
	}, [selectedSubmissionId, gallery?.submissions]);

	// Handler to close carousel and return to missions
	const handleCloseCarousel = useCallback(() => {
		setSelectedSubmissionId(null);
	}, []);

	const handleGridClick = useCallback(() => {
		console.log('Grid view not yet implemented');
	}, []);

	// Determine what to show
	const shouldShowCarousel =
		selectedSubmissionData && details?.status !== EventStatus.UPCOMING && !isPendingInvitation;

	const shouldShowCompletedCarousel =
		details?.status === EventStatus.COMPLETED &&
		!isPendingInvitation &&
		gallery?.submissions &&
		gallery.submissions.length > 0;

	const showCarouselView = shouldShowCarousel || shouldShowCompletedCarousel;

	// Memoize carousel images to prevent recreation on every render
	const carouselImages = useMemo(() => {
		if (!gallery?.submissions) return [];

		return gallery.submissions.map((submission) => ({
			front: submission.frontUrl,
			rear: submission.rearUrl,
			prompt: shouldShowCarousel
				? {
						profilePictureUrl: submission.submittedBy.profilePictureUrl,
						takenBy: submission.submittedBy.name,
						takenAt: submission.submittedAt,
						description: submission.photoPromptTitle,
					}
				: undefined,
		}));
	}, [gallery?.submissions, shouldShowCarousel]);

	// Calculate carousel index and prompt press handler
	const carouselIndex = useMemo(() => {
		return shouldShowCarousel && selectedSubmissionData ? selectedSubmissionData.index : 0;
	}, [shouldShowCarousel, selectedSubmissionData]);

	const carouselOnPromptPress = shouldShowCarousel ? handleCloseCarousel : undefined;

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
			{/* Gallery views - positioned behind carousel when hidden */}
			<View
				style={{
					flex: 1,
					opacity: showCarouselView ? 0 : 1,
					zIndex: showCarouselView ? 0 : 1,
				}}
				pointerEvents={showCarouselView ? 'none' : 'auto'}
			>
				{details?.status === EventStatus.UPCOMING && (
					<UpcomingGalleryView details={details} guests={guests} />
				)}
				{details?.status === EventStatus.ACTIVE && gallery && (
					<ActiveGalleryView
						gallery={gallery}
						currentUserId={currentUser?.id}
						onSubmissionSelect={setSelectedSubmissionId}
					/>
				)}
			</View>

			{/* Image Carousel - positioned on top when visible */}
			{gallery?.submissions && (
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
						initialIndex={carouselIndex}
						onPromptPress={carouselOnPromptPress}
						onGridClick={handleGridClick}
					/>
				</View>
			)}
		</View>
	);
};
export default GalleryTab;
