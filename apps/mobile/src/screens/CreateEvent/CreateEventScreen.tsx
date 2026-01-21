import { View, Keyboard, Alert, ScrollView } from 'react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { FormattedMessage, useIntl } from 'react-intl';
import { CommonActions, useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import * as Localization from 'expo-localization';

import { BottomSheet, Button, Container, PaginationDots, Stack } from '@src/components';
import CreateEventProvider from '@src/contexts/CreateEventContext';
import type { StackScreenOptions } from '@src/navigation/types';
import { eventsService, analyticsService } from '@src/services';
import { emitEventCreated } from '@src/utils';
import messages from './createEventScreenMessages';
import EventTitleStep from './steps/EventTitleStep';
import EventDateStep from './steps/EventDateStep';
import EventLocationStep from './steps/EventLocationStep';
import EventDetailsStep from './steps/EventDetailsStep';
import EventCreatedSuccessView from './components/EventCreatedSuccessView';
import CreateEventActions, { STICKY_FOOTER_CONFIG } from './components/CreateEventActions';
import { CreateStackParamList } from '@src/navigation/types';
import { Event } from '@flow/shared';

// Constants
const FORM_STEPS = [
	{
		index: 0,
		stepName: messages.eventTitleStep.stepName,
		component: <EventTitleStep />,
		formFields: ['title', 'eventType'],
		primaryActionLabel: messages.eventTitleStep.primaryAction,
	},
	{
		index: 1,
		stepName: messages.eventDateStep.stepName,
		component: <EventDateStep />,
		formFields: ['startDateUtc', 'endDateUtc'],
		primaryActionLabel: messages.eventDateStep.primaryAction,
	},
	{
		index: 2,
		stepName: messages.eventLocationStep.stepName,
		component: <EventLocationStep />,
		formFields: ['locationPlace', 'locationDetails'],
		primaryActionLabel: messages.eventLocationStep.primaryAction,
	},
	{
		index: 3,
		stepName: messages.eventDetailsStep.stepName,
		component: <EventDetailsStep />,
		formFields: ['description'],
		primaryActionLabel: messages.eventDetailsStep.primaryAction,
	},
];

type ScreenNavigationProp = StackNavigationProp<CreateStackParamList, 'CreateRoot'>;

const CreateEventScreen = () => {
	// Navigation hooks
	const navigation = useNavigation<ScreenNavigationProp>();
	const route = useRoute<RouteProp<CreateStackParamList, 'CreateRoot'>>();
	const intl = useIntl();

	// State hooks
	const [currentStep, setCurrentStep] = useState(FORM_STEPS[0]);
	const [unsavedChanges, setUnsavedChanges] = useState(false);
	const [isOpenExitModal, setIsOpenExitModal] = useState(false);
	const [isCreatingEvent, setIsCreatingEvent] = useState(false);
	const [isEventCreated, setIsEventCreated] = useState(false);
	const [eventCreated, setEventCreated] = useState<Event | undefined>(undefined);

	// Form hooks
	const form = useForm({
		defaultValues: {
			title: '',
			description: '',
			startDateUtc: null,
			endDateUtc: null,
			locationPlace: null,
			locationDetails: '',
			eventType: null,
		},
	});

	const { title, eventType, locationPlace, startDateUtc, endDateUtc, locationDetails } = form.watch();

	// Memoized values
	const previousStep = useMemo(() => {
		const step = FORM_STEPS?.[currentStep.index - 1];
		if (step) return step;
		return null;
	}, [currentStep.index]);

	const handleCreateForm = useCallback(async () => {
		Keyboard.dismiss();
		const isValid = await form.trigger(currentStep?.formFields as any);
		if (isValid) {
			const nextStep = FORM_STEPS?.[currentStep.index + 1];
			if (nextStep) {
				// Track step completion
				const stepNames = ['title', 'date', 'location', 'details'] as const;
				analyticsService.track('event_creation_step_completed', {
					step_number: currentStep.index + 1,
					step_name: stepNames[currentStep.index],
				});

				setCurrentStep(nextStep);
			} else {
				// Create event
				try {
					setIsCreatingEvent(true);

					// Get timezone from device
					const timezone = Localization.getCalendars()[0]?.timeZone ?? 'UTC';

					// Get form values
					const formValues = form.getValues() as any;

					// Validate required date fields
					if (!formValues.startDateUtc || !formValues.endDateUtc) {
						Alert.alert(
							intl.formatMessage(messages.createEventErrorTitle),
							intl.formatMessage(messages.selectStartEndDates),
						);
						return;
					}

					// Validate required location field
					if (!formValues.locationPlace) {
						Alert.alert(
							intl.formatMessage(messages.createEventErrorTitle),
							intl.formatMessage(messages.selectLocation),
						);
						return;
					}

					// Validate required description field
					if (!formValues.description || formValues.description.trim() === '') {
						Alert.alert(
							intl.formatMessage(messages.createEventErrorTitle),
							intl.formatMessage(messages.provideDescription),
						);
						return;
					}

					// Build request body
					const eventData = {
						title: formValues.title,
						description: formValues.description,
						startDateUtc: formValues.startDateUtc.toISOString(),
						endDateUtc: formValues.endDateUtc.toISOString(),
						locationPlace: formValues.locationPlace,
						locationDetails: formValues.locationDetails || undefined,
						timezone: timezone,
						eventType: formValues.eventType ?? undefined,
					};

					// Call API
					const response = await eventsService.createEvent(eventData);

					if (response.success) {
						const durationDays = Math.ceil(
							(formValues.endDateUtc.getTime() - formValues.startDateUtc.getTime()) / (1000 * 60 * 60 * 24),
						);

						analyticsService.track('event_created', {
							event_id: response.event?.id || '',
							event_type: formValues.eventType || 'other',
							has_description: !!formValues.description?.trim(),
							has_location: !!formValues.locationPlace,
							duration_days: durationDays,
						});

						setIsEventCreated(true);
						setEventCreated(response.event);
						emitEventCreated();
					} else {
						analyticsService.track('event_creation_failed', {
							error_type: response.error || 'unknown_error',
						});

						Alert.alert(
							intl.formatMessage(messages.createEventErrorTitle),
							response.error || intl.formatMessage(messages.createEventErrorMessage),
						);
					}
				} catch (error) {
					analyticsService.track('event_creation_failed', {
						error_type: 'network_error',
					});

					Alert.alert(
						intl.formatMessage(messages.createEventErrorTitle),
						intl.formatMessage(messages.createEventErrorMessage),
					);
				} finally {
					setIsCreatingEvent(false);
				}
			}
		}
	}, [setCurrentStep, setIsCreatingEvent, setIsEventCreated, form, currentStep, intl]);

	const handleStepBack = useCallback(
		(previousStep: any) => {
			setCurrentStep(previousStep);
		},
		[setCurrentStep],
	);

	/**
	 * Resets all form state and event creation state
	 * Use this function to ensure consistent cleanup across the component
	 */
	const resetFormState = useCallback(() => {
		form.reset();
		setCurrentStep(FORM_STEPS[0]);
		setIsEventCreated(false);
		setEventCreated(undefined);
		setUnsavedChanges(false);
	}, [form]);

	const navigateToEventDetails = useCallback(
		(openInviteModal: boolean) => {
			if (eventCreated?.id) {
				navigation.dispatch(
					CommonActions.navigate({
						name: 'FeedTab',
						params: {
							screen: 'EventDetails',
							params: { eventId: eventCreated.id, openInviteModal },
						},
					}),
				);
			}
		},
		[navigation, eventCreated?.id],
	);

	const handleGoBack = useCallback(() => {
		if (!isEventCreated && unsavedChanges) {
			const formValues = form.getValues() as any;
			analyticsService.track('event_creation_abandoned', {
				last_step_number: currentStep.index + 1,
				had_title: !!formValues.title?.trim(),
			});
		}

		resetFormState();

		const previousTab = route.params?.previousTab || 'FeedTab';

		if (isEventCreated && previousTab === 'FeedTab') {
			navigation.dispatch(
				CommonActions.navigate({
					name: 'FeedTab',
					params: {
						screen: 'FeedRoot',
						params: { refresh: Date.now() },
					},
				}),
			);
		} else {
			navigation.dispatch(
				CommonActions.navigate({
					name: previousTab,
				}),
			);
		}
	}, [
		navigation,
		resetFormState,
		isEventCreated,
		unsavedChanges,
		currentStep.index,
		form,
		route.params?.previousTab,
	]);

	// Effects
	useEffect(() => {
		analyticsService.track('event_creation_started');
	}, []);

	useEffect(() => {
		setUnsavedChanges(form.formState.isDirty);
	}, [form.formState.isDirty]);

	// Set custom back press handler based on unsaved changes
	useEffect(() => {
		navigation.setOptions({
			back: {
				icon: 'close',
				onPress: () => {
					if (!isEventCreated && unsavedChanges) {
						Keyboard.dismiss();
						setIsOpenExitModal(true);
					} else {
						handleGoBack();
					}
				},
			},
		} as Partial<StackScreenOptions>);
	}, [navigation, unsavedChanges, isEventCreated, handleGoBack]);

	useFocusEffect(() => {
		return () => {
			if (isEventCreated) {
				resetFormState();
			}
		};
	});

	return (
		<Container
			layout={{ flex: 1 }}
			spacing={{ paddingTop: '2xl', paddingHorizontal: '2xl' }}
			safeArea
			safeAreaEdges={['bottom']}
		>
			<BottomSheet
				visible={isOpenExitModal}
				onClose={() => {
					setIsOpenExitModal(false);
				}}
				title={intl.formatMessage(messages.discardEventTitle)}
				description={intl.formatMessage(messages.discardEventDescription)}
				icon={{ name: 'warning-outline' }}
				isExpandable={false}
				minHeight={0.4}
			>
				<Stack direction="horizontal" spacing={{ paddingTop: '3xl' }}>
					<Button
						onPress={() => {
							setIsOpenExitModal(false);
							handleGoBack();
						}}
						variant="danger"
						style={{ flexShrink: 1, flexDirection: 'row' }}
					>
						<FormattedMessage {...messages.leaveAnyway} />
					</Button>
					<Button
						onPress={() => {
							setIsOpenExitModal(false);
						}}
						variant="outline"
						style={{ flexShrink: 1, flexDirection: 'row' }}
					>
						<FormattedMessage {...messages.keepCreating} />
					</Button>
				</Stack>
			</BottomSheet>
			{!isEventCreated && (
				<View style={{ marginBottom: 24 }}>
					<PaginationDots variant="pagination" selectedIndex={currentStep.index} totalItems={4} />
				</View>
			)}

			{isEventCreated ? (
				<EventCreatedSuccessView
					title={title}
					eventType={eventType}
					startDateUtc={startDateUtc}
					endDateUtc={endDateUtc}
					locationPlace={locationPlace}
					locationDetails={locationDetails}
				/>
			) : (
				<ScrollView
					showsVerticalScrollIndicator={false}
					contentContainerStyle={{ paddingBottom: STICKY_FOOTER_CONFIG.TOTAL_SAFE_PADDING }}
				>
					<CreateEventProvider
						currentStepIndex={currentStep.index}
						onStepChange={(stepIndex) => {
							const targetStep = FORM_STEPS[stepIndex];
							if (targetStep) {
								setCurrentStep(targetStep);
							}
						}}
					>
						<FormProvider {...form}>{currentStep?.component}</FormProvider>
					</CreateEventProvider>
				</ScrollView>
			)}

			<CreateEventActions
				isEventCreated={isEventCreated}
				isCreatingEvent={isCreatingEvent}
				currentStep={currentStep}
				previousStep={previousStep}
				onPrimaryAction={
					isEventCreated
						? () => {
								navigateToEventDetails(true);
							}
						: handleCreateForm
				}
				onSecondaryAction={
					isEventCreated
						? () => {
								navigateToEventDetails(false);
							}
						: () => handleStepBack(previousStep)
				}
			/>
		</Container>
	);
};
export default CreateEventScreen;
