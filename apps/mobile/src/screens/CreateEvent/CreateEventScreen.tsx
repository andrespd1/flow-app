import { View, Keyboard } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { FormattedMessage, useIntl } from 'react-intl';
import { useNavigation } from '@react-navigation/native';

import { BottomSheet, Button, Container, PaginationDots, Stack } from '@src/components';
import { useLayout } from '@src/hooks/useLayout';
import CreateEventProvider from '@src/contexts/CreateEventContext';
import messages from './createEventScreenMessages';
import EventTitleStep from './steps/EventTitleStep';
import EventDateStep from './steps/EventDateStep';
import EventLocationStep from './steps/EventLocationStep';
import EventDetailsStep from './steps/EventDetailsStep';

// Constants
const FORM_STEPS = [
	{
		index: 0,
		stepName: 'title',
		component: <EventTitleStep />,
		formFields: ['title'],
		primaryActionLabel: messages.eventTitleStep.primaryAction,
	},
	{
		index: 1,
		stepName: 'dates',
		component: <EventDateStep />,
		formFields: ['startDate', 'endDate'],
		primaryActionLabel: messages.eventDateStep.primaryAction,
	},
	{
		index: 2,
		stepName: 'location',
		component: <EventLocationStep />,
		formFields: ['latitude', 'longitude', 'locationName', 'locationDetails'],
		primaryActionLabel: messages.eventLocationStep.primaryAction,
	},
	{
		index: 3,
		stepName: 'details',
		component: <EventDetailsStep />,
		formFields: ['description'],
		primaryActionLabel: messages.eventDetailsStep.primaryAction,
	},
];

const CreateEventScreen = () => {
	// Navigation hooks
	const navigation = useNavigation();

	// Context hooks
	const { setOnGoBack } = useLayout();
	const intl = useIntl();

	// State hooks
	const [currentStep, setCurrentStep] = useState(FORM_STEPS[0]);
	const [unsavedChanges, setUnsavedChanges] = useState(false);
	const [isOpenExitModal, setIsOpenExitModal] = useState(false);

	// Form hooks
	const form = useForm({
		defaultValues: {
			title: '',
			startDate: null,
			endDate: null,
			latitude: null,
			longitude: null,
			locationName: '',
			locationDetails: '',
		},
	});

	// Memoized values
	const previousStep = useMemo(() => {
		const step = FORM_STEPS?.[currentStep.index - 1];
		if (step) return step;
		return null;
	}, [currentStep.index]);

	// Effects
	useEffect(() => {
		setOnGoBack({
			icon: { name: 'close' },
			onPress: () => {
				if (unsavedChanges) {
					Keyboard.dismiss();
					setIsOpenExitModal(unsavedChanges);
				} else {
					navigation.canGoBack() && navigation.goBack();
				}
			},
		});
		return () => {
			setOnGoBack(null);
		};
	}, [setOnGoBack, unsavedChanges, navigation]);

	useEffect(() => {
		setUnsavedChanges(form.formState.isDirty);
	}, [form.formState.isDirty]);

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
							navigation.canGoBack() && navigation.goBack();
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
			<View style={{ marginBottom: 24 }}>
				<PaginationDots variant="pagination" selectedIndex={currentStep.index} totalItems={4} />
			</View>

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

			<Stack flex align="center" justify="end">
				<Button
					icon={{ name: 'arrow-forward' }}
					onPress={async () => {
						Keyboard.dismiss();
						const isValid = await form.trigger(currentStep?.formFields as any);
						if (isValid) {
							const nextStep = FORM_STEPS?.[currentStep.index + 1];
							if (nextStep) {
								setCurrentStep(nextStep);
							} else {
								//TODO: Call /api/events/create
							}
						}
					}}
				>
					<FormattedMessage {...currentStep.primaryActionLabel} />
				</Button>
				{previousStep && (
					<Button
						onPress={() => {
							setCurrentStep(previousStep);
						}}
						variant="secondary"
					>
						<FormattedMessage {...messages.backTo} values={{ stepName: previousStep.stepName }} />
					</Button>
				)}
			</Stack>
		</Container>
	);
};
export default CreateEventScreen;
