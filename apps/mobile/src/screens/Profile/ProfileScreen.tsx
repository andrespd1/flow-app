import { useState, useCallback, useLayoutEffect, useEffect } from 'react';
import { ScrollView, StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Container, Stack, Text, Button } from '@src/components';
import UploadProfilePicture from '@src/components/UploadProfilePicture';
import { useTheme } from '@src/theme';
import { useIntl } from 'react-intl';
import { ProfileScreenMessages } from './ProfileScreenMessages';
import { usersService } from '@src/services/usersService';
import { eventsService } from '@src/services/eventsService';
import { StackNavigationProp } from '@react-navigation/stack';
import { ProfileStackParamList } from '@src/navigation/types';
import { format } from 'date-fns';
import CalendarActivity from './components/CalendarActivity';
import { useAuth } from '@src/contexts/AuthContext';
import SkeletonProfileHeader from '@src/skeletons/SkeletonProfileHeader';
import SkeletonCalendarActivity from '@src/skeletons/SkeletonCalendarActivity';

type ProfileScreenNavigationProp = StackNavigationProp<ProfileStackParamList, 'ProfileRoot'>;
type ProfileScreenRouteProp = RouteProp<ProfileStackParamList, 'ProfileRoot'>;

export default function ProfileScreen() {
	const { theme } = useTheme();
	const intl = useIntl();
	const navigation = useNavigation<ProfileScreenNavigationProp>();
	const route = useRoute<ProfileScreenRouteProp>();
	const { user: authUser, setUser: setAuthUser } = useAuth();

	const userId = route.params?.userId;
	const isOwnProfile = !userId || userId === authUser?.id;

	const [nextEventDate, setNextEventDate] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Determine which user data to use
	const user = isOwnProfile ? authUser : null;

	useLayoutEffect(() => {
		navigation.setOptions({
			showNotifications: false,
			actions: isOwnProfile
				? [
						{
							icon: 'settings-outline',
							onPress: () => navigation.navigate('Settings'),
						},
					]
				: [],
		} as any);
	}, [navigation, isOwnProfile]);

	const fetchNextEventDate = useCallback(async () => {
		if (!user?.id) return;

		try {
			setLoading(true);
			setError(null);

			const nextEventResponse = await eventsService.getNextEventDate(user.id);
			if (nextEventResponse.success) {
				setNextEventDate(nextEventResponse.date || null);
			} else {
				setNextEventDate(null);
			}
		} catch (err) {
			setError(intl.formatMessage(ProfileScreenMessages.errorLoadingProfile));
		} finally {
			setLoading(false);
		}
	}, [user?.id, intl]);

	const handleProfilePhotoSelected = useCallback(
		async (uri: string) => {
			try {
				const response = await usersService.updateProfilePhoto(uri);

				if (response.success) {
					// Fetch updated user data and update auth context
					const userResponse = await usersService.getCurrentUser();
					if (userResponse.success && userResponse.user) {
						setAuthUser(userResponse.user);
					}
					Alert.alert(
						intl.formatMessage(ProfileScreenMessages.successTitle),
						intl.formatMessage(ProfileScreenMessages.profilePhotoUpdated),
					);
				} else {
					Alert.alert(
						intl.formatMessage(ProfileScreenMessages.errorTitle),
						response.error || intl.formatMessage(ProfileScreenMessages.profilePhotoUpdateFailed),
					);
				}
			} catch (error) {
				Alert.alert(
					intl.formatMessage(ProfileScreenMessages.errorTitle),
					intl.formatMessage(ProfileScreenMessages.profilePhotoUpdateFailed),
				);
			}
		},
		[setAuthUser, intl],
	);

	useEffect(() => {
		fetchNextEventDate();
	}, [fetchNextEventDate]);

	if (loading) {
		return (
			<Container layout={{ flex: 1 }} safeArea safeAreaEdges={['bottom']}>
				<ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
					<SkeletonProfileHeader />

					{/* My Activity Section */}
					<Stack spacing={{ paddingHorizontal: 'xl', paddingTop: '3xl', paddingBottom: '2xl' }} gap="lg">
						<Text size="3xl" weight="semibold" style={{ color: theme.colors.textOnBackground }}>
							{intl.formatMessage(ProfileScreenMessages.myActivity)}
						</Text>

						<SkeletonCalendarActivity />
					</Stack>
				</ScrollView>
			</Container>
		);
	}

	if (error || !user) {
		return (
			<Container
				layout={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
				spacing={{ padding: 'xl' }}
			>
				<Stack gap="lg" align="center">
					<Text size="xl" style={{ color: theme.colors.error, textAlign: 'center' }}>
						{error || intl.formatMessage(ProfileScreenMessages.errorLoadingProfile)}
					</Text>
					<Button onPress={fetchNextEventDate}>{intl.formatMessage(ProfileScreenMessages.retry)}</Button>
				</Stack>
			</Container>
		);
	}

	return (
		<Container layout={{ flex: 1 }} safeArea safeAreaEdges={['bottom']}>
			<ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
				{/* Profile Header Section */}
				<Stack
					spacing={{ paddingHorizontal: 'xl', paddingTop: '2xl' }}
					direction="horizontal"
					align="center"
					gap="lg"
				>
					{/* Profile Picture Upload */}
					<UploadProfilePicture
						initialImageUrl={user.profilePhotoUrl}
						onImageSelected={isOwnProfile ? handleProfilePhotoSelected : undefined}
						size={80}
					/>

					{/* User Info - Name and Next Event */}
					<Stack gap="xs" style={{ flex: 1 }}>
						{/* User Name */}
						<Text size="4xl" weight="bold" style={{ color: theme.colors.textOnBackground }}>
							{user.name}
						</Text>

						{/* Next Event Info */}
						{nextEventDate ? (
							<Text size="lg" weight="regular" style={{ color: theme.colors.textSecondary }}>
								{intl.formatMessage(ProfileScreenMessages.nextEventOn, {
									date: format(new Date(nextEventDate), 'MMM dd, yyyy • h:mm a'),
								})}
							</Text>
						) : (
							<Text size="lg" weight="regular" style={{ color: theme.colors.textSecondary }}>
								{intl.formatMessage(ProfileScreenMessages.noUpcomingEvents)}
							</Text>
						)}
					</Stack>
				</Stack>

				{/* My Activity Section */}
				<Stack spacing={{ paddingHorizontal: 'xl', paddingTop: '3xl', paddingBottom: '2xl' }} gap="lg">
					<Text size="3xl" weight="semibold" style={{ color: theme.colors.textOnBackground }}>
						{intl.formatMessage(ProfileScreenMessages.myActivity)}
					</Text>

					{/* Calendar Component */}
					<CalendarActivity userId={user.id} />
				</Stack>
			</ScrollView>
		</Container>
	);
}

const styles = StyleSheet.create({
	scrollContent: {
		flexGrow: 1,
	},
});
