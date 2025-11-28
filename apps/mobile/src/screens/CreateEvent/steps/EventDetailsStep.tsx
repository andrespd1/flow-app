import { Stack, Text, TextArea } from '@src/components';
import { Controller, useFormContext } from 'react-hook-form';
import messages from '../createEventScreenMessages';
import { FormattedMessage, useIntl } from 'react-intl';
import { useTheme } from '@src/theme';
import { useState, useEffect } from 'react';
import { eventsService } from '@src/services/eventsService';
import { useCreateEvent } from '@src/hooks/useCreateEvent';
import EventPreviewCard from '../components/EventPreviewCard';

const EventDetailsStep = () => {
	const [localEventType, setLocalEventType] = useState<string | null>(null);
	const [isClassifying, setIsClassifying] = useState(false);

	const intl = useIntl();
	const { control, watch, setValue } = useFormContext();
	const { theme } = useTheme();
	const { goToStep } = useCreateEvent();
	const {
		title,
		description,
		startDateUtc,
		endDateUtc,
		locationPlace,
		locationDetails,
		eventType: formEventType,
	} = watch();

	useEffect(() => {
		if (formEventType) {
			setLocalEventType(formEventType);
		}
	}, [formEventType]);

	useEffect(() => {
		if (formEventType) {
			return;
		}

		if (!title || !startDateUtc) {
			setLocalEventType(null);
			setValue('eventType', null);
			return;
		}

		// Debounce the API call
		const timeoutId = setTimeout(async () => {
			try {
				setIsClassifying(true);
				const response = await eventsService.classifyEvent(title, startDateUtc, description);
				if (response.success && response.eventType) {
					setLocalEventType(response.eventType);
					setValue('eventType', response.eventType);
				}
			} catch (error) {
				console.error('Error classifying event:', error);
				// Set a default event type on error
				setLocalEventType('social');
				setValue('eventType', 'social');
			} finally {
				setIsClassifying(false);
			}
		}, 500);

		return () => clearTimeout(timeoutId);
	}, [title, description, startDateUtc, setValue, formEventType]);

	return (
		<>
			<Text size="3xl" style={{ color: theme.colors.textOnBackground, marginBottom: 24 }} weight="semibold">
				<FormattedMessage {...messages.eventDetailsStep.description} />
			</Text>
			<Stack gap="2xl">
				<Controller
					control={control}
					name="description"
					rules={{
						required: intl.formatMessage(messages.eventDetailsStep.descriptionRequired),
					}}
					render={({ field: { onChange, value }, fieldState: { error } }) => (
						<TextArea
							label={intl.formatMessage(messages.eventDetailsStep.descriptionLabel)}
							placeholder={intl.formatMessage(messages.eventDetailsStep.descriptionPlaceholder)}
							value={value}
							onChangeText={onChange}
							showDoneButton
							error={error?.message}
						/>
					)}
				/>
				<Stack>
					<Text size="3xl" style={{ color: theme.colors.textTertiary, marginBottom: 24 }} weight="semibold">
						<FormattedMessage {...messages.eventDetailsStep.previewDescription} />
					</Text>
					<EventPreviewCard
						title={title}
						eventType={localEventType}
						startDateUtc={startDateUtc}
						endDateUtc={endDateUtc}
						locationPlace={locationPlace}
						locationDetails={locationDetails}
						isClassifying={isClassifying}
						showEditButtons={true}
						onEditTitle={() => goToStep(0)}
						onEditDate={() => goToStep(1)}
						onEditLocation={() => goToStep(2)}
						onEditEventType={() => goToStep(0)}
					/>
				</Stack>
			</Stack>
		</>
	);
};
export default EventDetailsStep;
