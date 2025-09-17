import { StyleSheet, View, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import { useMemo, useState } from 'react';
import { Button, Container, PaginationDots, Stack } from '@src/components';
import EventTitleStep from './steps/EventTitleStep';
import { FormProvider, useForm } from 'react-hook-form';
import EventDateStep from './steps/EventDateStep';
import createEventScreenMessages from './createEventScreenMessages';
import { FormattedMessage } from 'react-intl';

const FORM_STEPS = [
	{
		index: 0,
		stepName: 'title',
		component: <EventTitleStep />,
		formFields: ['title'],
		primaryActionLabel: createEventScreenMessages.eventTitleStep.primaryAction,
	},
];

const CreateEventScreen = () => {
	const [currentStep, setCurrentStep] = useState(FORM_STEPS[0]);
	const previousStep = useMemo(() => {
		const step = FORM_STEPS?.[currentStep.index - 1];
		if (step) return step;
		return null;
	}, [currentStep.index]);

	const form = useForm({
		defaultValues: {
			title: '',
		},
	});

	return (
		<Container
			layout={{ flex: 1 }}
			spacing={{ paddingTop: '2xl', paddingHorizontal: '2xl' }}
			safeArea
			safeAreaEdges={['bottom']}
		>
			<KeyboardAvoidingView
				style={{ flex: 1 }}
				behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
				keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 20}
			>
				<View style={{ marginBottom: 24 }}>
					<PaginationDots variant="pagination" selectedIndex={currentStep.index} totalItems={4} />
				</View>

				<FormProvider {...form}>{currentStep?.component}</FormProvider>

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
							<FormattedMessage
								{...createEventScreenMessages.backTo}
								values={{ stepName: previousStep.stepName }}
							/>
						</Button>
					)}
				</Stack>
			</KeyboardAvoidingView>
		</Container>
	);
};
export default CreateEventScreen;
