import { useState, useCallback, useLayoutEffect } from 'react';
import { ScrollView, StyleSheet, Alert } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Container, Stack, Text, Button } from '@src/components';
import UploadProfilePicture from '@src/components/UploadProfilePicture';
import { useTheme } from '@src/theme';
import { useIntl } from 'react-intl';
import { ProfileScreenMessages } from './ProfileScreenMessages';
import { userService } from '@src/services/userService';
import { eventsService } from '@src/services/eventsService';
import { GetCurrentUserResponse } from '@flow/shared/responses';
import { StackNavigationProp } from '@react-navigation/stack';
import { ProfileStackParamList } from '@src/navigation/types';
import { format } from 'date-fns';
import CalendarActivity from './components/CalendarActivity';
import { useAuth } from '@src/contexts/AuthContext';

type ProfileScreenNavigationProp = StackNavigationProp<ProfileStackParamList, 'ProfileRoot'>;
type UserData = NonNullable<GetCurrentUserResponse['user']>;

export default function ProfileScreen() {
	const { theme } = useTheme();
	const intl = useIntl();
	const navigation = useNavigation<ProfileScreenNavigationProp>();
	const { setUser: setAuthUser } = useAuth();

	const [user, setUser] = useState<UserData | null>(null);
	const [nextEventDate, setNextEventDate] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	// Configure header with settings button
	useLayoutEffect(() => {
		navigation.setOptions({
			actions: [
				{
					icon: 'settings-outline',
					onPress: () => navigation.navigate('Settings'),
				},
			],
		} as any);
	}, [navigation]);

	const fetchUserData = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			// Fetch user data first
			const userResponse = await userService.getCurrentUser();

			if (userResponse.success && userResponse.user) {
				setUser(userResponse.user);

				// Fetch next event date after we have userId
				const nextEventResponse = await eventsService.getNextEventDate(userResponse.user.id);
				if (nextEventResponse.success) {
					setNextEventDate(nextEventResponse.date || null);
				} else {
					setNextEventDate(null);
				}
			} else {
				setError(userResponse.error || intl.formatMessage(ProfileScreenMessages.errorLoadingProfile));
			}
		} catch (err) {
			setError(intl.formatMessage(ProfileScreenMessages.errorLoadingProfile));
		} finally {
			setLoading(false);
		}
	}, [intl]);

	const handleProfilePhotoSelected = useCallback(
		async (uri: string) => {
			try {
				const response = await userService.updateProfilePhoto(uri);

				if (response.success) {
					// Fetch updated user data
					const userResponse = await userService.getCurrentUser();
					if (userResponse.success && userResponse.user) {
						setUser(userResponse.user);
						setAuthUser(userResponse.user);
					}
					Alert.alert('Success', 'Profile photo updated successfully');
				} else {
					Alert.alert('Error', response.error || 'Failed to update profile photo');
				}
			} catch (error) {
				Alert.alert('Error', 'Failed to update profile photo');
			}
		},
		[setAuthUser],
	);

	useFocusEffect(
		useCallback(() => {
			fetchUserData();
		}, [fetchUserData]),
	);

	if (loading) {
		return (
			<Container layout={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
				<Text size="xl">{intl.formatMessage(ProfileScreenMessages.loading)}</Text>
			</Container>
		);
	}

	if (error || !user) {
		return (
			<Container layout={{ flex: 1, justifyContent: 'center', alignItems: 'center' }} spacing={{ padding: 'xl' }}>
				<Stack gap="lg" align="center">
					<Text size="xl" style={{ color: theme.colors.error, textAlign: 'center' }}>
						{error || intl.formatMessage(ProfileScreenMessages.errorLoadingProfile)}
					</Text>
					<Button onPress={fetchUserData}>
						{intl.formatMessage(ProfileScreenMessages.retry)}
					</Button>
				</Stack>
			</Container>
		);
	}

	return (
		<Container layout={{ flex: 1 }} safeArea safeAreaEdges={['bottom']}>
			<ScrollView
				showsVerticalScrollIndicator={false}
				contentContainerStyle={styles.scrollContent}
			>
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
						onImageSelected={handleProfilePhotoSelected}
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
				<Stack spacing={{ paddingHorizontal: 'xl', paddingTop: '3xl' }} gap="lg">
					<Text size="3xl" weight="semibold" style={{ color: theme.colors.textOnBackground }}>
						{intl.formatMessage(ProfileScreenMessages.myActivity)}
					</Text>

					{/* Calendar Component */}
					<CalendarActivity userId={user.id} />
				</Stack>

				{/* Event Preview Section */}
				{/* TODO: Implement Event Preview Card */}
				<Stack spacing={{ paddingHorizontal: 'xl', paddingTop: 'xl', paddingBottom: '2xl' }}>
					<Stack
						spacing={{ padding: 'lg' }}
						style={{
							backgroundColor: theme.colors.surface,
							borderRadius: 12,
							minHeight: 200,
						}}
						align="center"
						justify="center"
					>
						<Text size="lg" style={{ color: theme.colors.textSecondary }}>
							Event preview coming soon...
						</Text>
					</Stack>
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
