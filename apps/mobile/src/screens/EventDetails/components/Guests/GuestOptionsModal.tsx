import { ActionOption, Stack } from '@src/components';
import BottomSheet from '@src/components/BottomSheet';
import { InvitationStatus } from '@flow/shared/enums';
import { useState } from 'react';
import { useEventDetails } from '../../EventDetailsContext';
import GuestItem from './GuestItem';
import { invitationsService, analyticsService } from '@src/services';

interface Guest {
	id: string;
	name: string;
	profilePhotoUrl: string | null;
	invitationStatus: InvitationStatus;
	isHost: boolean;
	invitationId?: string;
}

interface GuestOptionsModalProps {
	visible: boolean;
	onClose: () => void;
	guest: Guest | null;
}

const GuestOptionsModal = ({ visible, onClose, guest }: GuestOptionsModalProps) => {
	const { refetch, details } = useEventDetails();
	const [isLoading, setIsLoading] = useState(false);

	if (!guest) return null;

	const GUEST_OPTIONS = [
		{
			id: 'resend',
			label: 'Resend invitation',
			icon: { name: 'send', library: 'feather' as const },
			visible: (guest: Guest) => !guest.isHost && guest.invitationStatus === InvitationStatus.PENDING,
			onPress: async (guest: Guest, onClose: () => void) => {
				if (!guest.invitationId || isLoading) return;

				setIsLoading(true);
				try {
					const response = await invitationsService.resendInvitation(guest.invitationId);

					if (response.success) {
						await refetch();
					} else {
						console.error('Failed to resend invitation:', response.error);
					}
				} catch (error) {
					console.error('Error resending invitation:', error);
				} finally {
					setIsLoading(false);
					onClose();
				}
			},
		},
		{
			id: 'revoke',
			label: 'Revoke invitation',
			icon: { name: 'email-remove', library: 'material-community' as const },
			visible: (guest: Guest) => !guest.isHost,
			onPress: async (guest: Guest, onClose: () => void) => {
				if (!guest.invitationId || isLoading) return;

				setIsLoading(true);
				try {
					const response = await invitationsService.revokeInvitation(guest.invitationId);

					if (response.success) {
						// Track RSVP response (remove)
						if (details?.id) {
							analyticsService.track('event_rsvp_responded', {
								event_id: details.id,
								response_type: 'remove',
							});
						}

						await refetch();
					} else {
						console.error('Failed to revoke invitation:', response.error);
					}
				} catch (error) {
					console.error('Error revoking invitation:', error);
				} finally {
					setIsLoading(false);
					onClose();
				}
			},
		},
	];

	const visibleOptions = GUEST_OPTIONS.filter((option) => option.visible(guest));

	return (
		<BottomSheet visible={visible} onClose={onClose} isExpandable={false} minHeight={0.4}>
			<Stack gap="lg" spacing={{ paddingTop: 'lg' }}>
				{/* Guest Preview */}
				<GuestItem
					name={guest.name}
					profilePhotoUrl={guest.profilePhotoUrl}
					isHost={guest.isHost}
					invitationStatus={guest.invitationStatus}
				/>

				{/* Action Options */}
				{visibleOptions.map((option) => (
					<ActionOption
						key={option.id}
						label={option.label}
						icon={option.icon}
						disabled={isLoading}
						onPress={() => option.onPress(guest, onClose)}
					/>
				))}
			</Stack>
		</BottomSheet>
	);
};

export default GuestOptionsModal;
