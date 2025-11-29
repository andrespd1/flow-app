import { Button, Icon, Stack, Text } from '@src/components';
import UserAvatarGroup from '@src/components/UserAvatarGroup';
import { useTheme } from '@src/theme';
import { useAuth } from '@src/contexts/AuthContext';
import { useEventDetails } from '../../EventDetailsContext';
import { StyleSheet } from 'react-native';
import { FormattedMessage, useIntl } from 'react-intl';
import messages from '../../eventDetailsMessage';
import { useMemo, useCallback } from 'react';
import { getStaticCountdownText } from '@src/utils/countdownUtils';
import type { GetEventDetailsResponse } from '@flow/shared';

interface UpcomingGalleryViewProps {
	details: GetEventDetailsResponse['details'] | null;
	guests: GetEventDetailsResponse['guests'] | null;
}

const UpcomingGalleryView = ({ details, guests }: UpcomingGalleryViewProps) => {
	const { theme } = useTheme();
	const intl = useIntl();
	const { user: currentUser } = useAuth();
	const { setSelectedTab, setOpenInviteModal } = useEventDetails();

	const handleSeeAllDetails = useCallback(() => {
		setSelectedTab('details');
	}, [setSelectedTab]);

	const handleInvitePeople = useCallback(() => {
		setSelectedTab('guests');
		setOpenInviteModal(true);
	}, [setSelectedTab, setOpenInviteModal]);

	const guestProfilePictures = useMemo(() => {
		if (!guests?.users) return [];

		return guests.users
			.filter((user) => user.id !== currentUser?.id)
			.map((user) => user.profilePhotoUrl)
			.filter(Boolean) as string[];
	}, [guests?.users, currentUser?.id]);

	const peopleReadyMessage = useMemo(() => {
		const guestCount = guests?.totalCount ?? 0;
		if (guestCount === 0) {
			return intl.formatMessage(messages.galleryTab.peopleReadyCountZero);
		} else if (guestCount === 1) {
			return intl.formatMessage(messages.galleryTab.peopleReadyCountSingular);
		} else {
			return intl.formatMessage(messages.galleryTab.peopleReadyCountPlural, {
				count: guestCount,
			});
		}
	}, [guests?.totalCount, intl]);

	const countdownDisplay = useMemo(() => {
		if (!details?.startDateUtc) return '';

		return getStaticCountdownText(details.startDateUtc, {
			dayUnit: intl.formatMessage(messages.galleryTab.dayUnit),
			daysUnit: intl.formatMessage(messages.galleryTab.daysUnit),
			hourUnit: intl.formatMessage(messages.galleryTab.hourUnit),
			hoursUnit: intl.formatMessage(messages.galleryTab.hoursUnit),
			minuteUnit: intl.formatMessage(messages.galleryTab.minuteUnit),
			minutesUnit: intl.formatMessage(messages.galleryTab.minutesUnit),
			lessThanMin: intl.formatMessage(messages.galleryTab.lessThanMin),
			startingNow: intl.formatMessage(messages.galleryTab.startingNow),
		});
	}, [details?.startDateUtc, intl]);

	const locationName =
		details?.locationPlace?.displayName ?? intl.formatMessage(messages.galleryTab.locationNotAvailable);

	const styles = StyleSheet.create({
		cardContainer: {
			backgroundColor: theme.colors.galleryTab.itemBackground,
			borderRadius: 12,
			borderWidth: 1,
			borderColor: theme.colors.galleryTab.itemBorder,
		},
	});

	return (
		<Stack justify="center" align="center" gap="lg" spacing={{ paddingTop: 'lg', padding: 'xl' }}>
			<Stack direction="horizontal" align="center" gap={'xs'}>
				<Icon name="camera-outline" color={theme.colors.galleryTab.tertiary} />
				<Text style={{ color: theme.colors.galleryTab.tertiary, textAlign: 'center' }}>
					{' '}
					<FormattedMessage {...messages.galleryTab.photosComingSoon} />
				</Text>
			</Stack>
			<Text
				size="xl"
				weight="medium"
				style={{ color: theme.colors.galleryTab.secondary, textAlign: 'center' }}
			>
				<FormattedMessage {...messages.galleryTab.eventStartsIn} />
			</Text>
			<Text
				size="6xl"
				weight="bold"
				style={{ color: theme.colors.galleryTab.timerText, textAlign: 'center' }}
			>
				{countdownDisplay}
			</Text>
			<Text style={{ color: theme.colors.galleryTab.tertiary, textAlign: 'center' }}>
				<FormattedMessage {...messages.galleryTab.photosWillAppear} />
			</Text>
			<Stack spacing={{ paddingTop: 'lg' }} gap={'lg'} style={{ width: '100%' }}>
				<Stack
					direction="horizontal"
					spacing={{ padding: 'xl' }}
					style={styles.cardContainer}
					align="center"
					justify="center"
					gap={'xs'}
				>
					<Icon name="pin-outline" color={theme.colors.galleryTab.secondary} />
					<Text style={{ color: theme.colors.galleryTab.secondary }} numberOfLines={1}>
						{locationName}
					</Text>
				</Stack>
				<Stack
					direction="horizontal"
					spacing={{ padding: 'xl' }}
					style={styles.cardContainer}
					align="center"
					justify="center"
					gap={'xs'}
				>
					{Boolean(guestProfilePictures.length) && (
						<UserAvatarGroup profilePictureUrls={guestProfilePictures} />
					)}
					<Text
						style={{
							color: theme.colors.galleryTab.secondary,
							flexShrink: 1,
							textAlign: 'center',
							height: 20,
						}}
						numberOfLines={1}
					>
						{peopleReadyMessage}
					</Text>
				</Stack>
				<Stack gap={'xl'} spacing={{ padding: 'lg' }} align="center">
					<Button icon={{ name: 'information-circle-outline' }} onPress={handleSeeAllDetails}>
						<FormattedMessage {...messages.galleryTab.seeAllDetailsBtn} />
					</Button>
					<Button variant="outline" icon={{ name: 'add' }} iconDirection="left" onPress={handleInvitePeople}>
						<FormattedMessage {...messages.galleryTab.invitePeopleBtn} />
					</Button>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default UpcomingGalleryView;
