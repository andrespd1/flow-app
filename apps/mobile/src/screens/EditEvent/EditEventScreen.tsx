import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useForm, FormProvider } from 'react-hook-form';
import { useIntl } from 'react-intl';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, Container, Icon, Stack, Text } from '@src/components';
import { TitleField, TypeField, DescriptionField, DateFields, LocationFields } from '@src/formFields';
import { eventsService } from '@src/services/eventsService';
import { useAuth } from '@src/contexts/AuthContext';
import { useTheme } from '@src/theme';
import { FeedStackParamList } from '@src/navigation/types';
import messages from './editEventScreenMessages';
import type { UpdateEventRequestBody } from '@flow/shared/requests';
import { EventStatus } from '@flow/shared';
import SkeletonEditEvent from '@src/skeletons/SkeletonEditEvent';
import { useNotificationContext } from '@src/contexts/NotificationContext';

type EditEventScreenRouteProp = RouteProp<FeedStackParamList, 'EditEvent'>;
type EditEventScreenNavigationProp = StackNavigationProp<FeedStackParamList, 'EditEvent'>;

interface EditEventFormData {
	title: string;
	eventType: string;
	description: string;
	startDateUtc: Date;
	endDateUtc: Date;
	locationPlace: any;
	locationDetails: string;
}

const EditEventScreen = () => {
	const route = useRoute<EditEventScreenRouteProp>();
	const navigation = useNavigation<EditEventScreenNavigationProp>();
	const intl = useIntl();
	const { theme } = useTheme();
	const { user } = useAuth();
	const { showSnackbar } = useNotificationContext();

	const { eventId } = route.params;

	const [isLoading, setIsLoading] = useState(true);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [eventStatus, setEventStatus] = useState<string | null>(null);

	const methods = useForm<EditEventFormData>({
		mode: 'onChange',
		defaultValues: {
			title: '',
			eventType: '',
			description: '',
			startDateUtc: new Date(),
			endDateUtc: new Date(),
			locationPlace: null,
			locationDetails: '',
		},
	});

	const { handleSubmit, reset, formState } = methods;
	const hasChanges = Object.keys(formState.dirtyFields).length > 0;

	// Fetch event data and validate permissions
	useEffect(() => {
		const loadEventData = async () => {
			try {
				setIsLoading(true);

				const response = await eventsService.getBasicEventInfo(eventId);

				if (!response.success || !response.basicInfo) {
					showSnackbar(intl.formatMessage(messages.errorLoadingEvent), {
						type: 'error',
						duration: 4000,
					});
					return;
				}

				const { basicInfo } = response;

				// Check if user is the creator
				if (basicInfo.creatorId !== user?.id) {
					showSnackbar(intl.formatMessage(messages.errorNotCreator), {
						type: 'error',
						duration: 4000,
					});
					setTimeout(() => {
						navigation.goBack();
					}, 2000);
					return;
				}

				// Check if event is completed
				if (basicInfo.status === 'COMPLETED') {
					showSnackbar(intl.formatMessage(messages.errorEventCompleted), {
						type: 'error',
						duration: 4000,
					});
					setTimeout(() => {
						navigation.goBack();
					}, 2000);
					return;
				}

				// Store event status
				setEventStatus(basicInfo.status);

				// Populate form with event data
				reset({
					title: basicInfo.title,
					eventType: basicInfo.eventType || '',
					description: basicInfo.description || '',
					startDateUtc: new Date(basicInfo.startDateUtc),
					endDateUtc: new Date(basicInfo.endDateUtc),
					locationPlace: basicInfo.locationPlace,
					locationDetails: basicInfo.locationDetails || '',
				});
			} catch (err) {
				console.error('Error loading event data:', err);
				showSnackbar(intl.formatMessage(messages.errorLoadingEvent), {
					type: 'error',
					duration: 4000,
				});
			} finally {
				setIsLoading(false);
			}
		};

		loadEventData();
	}, [eventId, user?.id, intl, navigation, reset, showSnackbar]);

	const onSubmit = useCallback(
		async (data: EditEventFormData) => {
			try {
				setIsSubmitting(true);

				const updateData: UpdateEventRequestBody = {};

				if (formState.dirtyFields.title) {
					updateData.title = data.title;
				}
				if (formState.dirtyFields.eventType) {
					updateData.eventType = data.eventType || undefined;
				}
				if (formState.dirtyFields.description) {
					updateData.description = data.description;
				}
				if (formState.dirtyFields.startDateUtc) {
					updateData.startDateUtc = data.startDateUtc.toISOString();
				}
				if (formState.dirtyFields.endDateUtc) {
					updateData.endDateUtc = data.endDateUtc.toISOString();
				}
				if (formState.dirtyFields.locationPlace) {
					updateData.locationPlace = data.locationPlace;
				}
				if (formState.dirtyFields.locationDetails) {
					updateData.locationDetails = data.locationDetails || undefined;
				}

				const response = await eventsService.updateEvent(eventId, updateData);

				if (response.success) {
					showSnackbar(intl.formatMessage(messages.successMessage), {
						type: 'success',
						duration: 3000,
					});
					navigation.navigate('EventDetails', { eventId, refresh: Date.now() }, { pop: true });
				} else {
					showSnackbar(response.error || intl.formatMessage(messages.errorUpdating), {
						type: 'error',
						duration: 4000,
					});
				}
			} catch (err) {
				console.error('Error updating event:', err);
				showSnackbar(intl.formatMessage(messages.errorUpdating), {
					type: 'error',
					duration: 4000,
				});
			} finally {
				setIsSubmitting(false);
			}
		},
		[eventId, formState.dirtyFields, intl, navigation, showSnackbar],
	);

	if (isLoading) {
		return <SkeletonEditEvent />;
	}

	return (
		<FormProvider {...methods}>
			<Container>
				<ScrollView
					style={styles.scrollView}
					contentContainerStyle={styles.scrollContentContainer}
					showsVerticalScrollIndicator={false}
				>
					<Stack gap="2xl" style={styles.content}>
						{/* Event Basics Section */}
						<Stack gap="lg">
							<Text size="lg" weight="semibold" style={{ color: theme.colors.textTertiary }}>
								{intl.formatMessage(messages.eventBasicsTitle)}
							</Text>
							<Stack
								style={{
									...styles.card,
									backgroundColor: theme.colors.editEvent.cardBackround,
								}}
								spacing={{ padding: 'xl' }}
								gap="xl"
							>
								<TitleField />
								<TypeField />
								<DescriptionField />
							</Stack>
						</Stack>

						{/* When Section */}
						<Stack gap="lg">
							<Stack direction="horizontal" align="center" gap="sm">
								<Icon name="time-outline" size={20} color={theme.colors.textTertiary} />
								<Text size="lg" weight="semibold" style={{ color: theme.colors.textTertiary }}>
									{intl.formatMessage(messages.whenTitle)}
								</Text>
							</Stack>
							<Stack
								style={{
									...styles.card,
									backgroundColor: theme.colors.editEvent.cardBackround,
								}}
								spacing={{ padding: 'xl' }}
							>
								<DateFields
									disableStartDate={eventStatus === EventStatus.ACTIVE}
									startDateDisclaimer={
										eventStatus === EventStatus.ACTIVE
											? intl.formatMessage(messages.startDateDisabledDisclaimer)
											: undefined
									}
								/>
							</Stack>
						</Stack>

						{/* Where Section */}
						<Stack gap="lg">
							<Stack direction="horizontal" align="center" gap="sm">
								<Icon name="location-outline" size={20} color={theme.colors.textTertiary} />
								<Text size="lg" weight="semibold" style={{ color: theme.colors.textTertiary }}>
									{intl.formatMessage(messages.whereTitle)}
								</Text>
							</Stack>
							<Stack
								style={{
									...styles.card,
									backgroundColor: theme.colors.editEvent.cardBackround,
								}}
								spacing={{ padding: 'xl' }}
							>
								<LocationFields />
							</Stack>
						</Stack>
					</Stack>
				</ScrollView>

				{/* Sticky Button with Gradient Fade */}
				<View style={styles.stickyButtonContainer}>
					<LinearGradient
						colors={[theme.colors.background + '00', theme.colors.background]}
						style={styles.gradient}
					/>
					<View style={{ ...styles.buttonWrapper, backgroundColor: theme.colors.background }}>
						<Button
							onPress={handleSubmit(onSubmit)}
							disabled={isSubmitting || !hasChanges}
							loading={isSubmitting}
							style={styles.button}
						>
							{intl.formatMessage(messages.updateButton)}
						</Button>
					</View>
				</View>
			</Container>
		</FormProvider>
	);
};

const styles = StyleSheet.create({
	scrollView: {
		flex: 1,
	},
	scrollContentContainer: {
		paddingBottom: 100,
	},
	content: {
		paddingHorizontal: 16,
		paddingTop: 16,
	},
	card: {
		borderRadius: 12,
	},
	errorContainer: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		paddingHorizontal: 32,
	},
	stickyButtonContainer: {
		position: 'absolute',
		bottom: 0,
		left: 0,
		right: 0,
	},
	gradient: {
		height: 40,
	},
	buttonWrapper: {
		paddingHorizontal: 16,
		paddingBottom: 16,
	},
	button: {
		width: '100%',
	},
});

export default EditEventScreen;
