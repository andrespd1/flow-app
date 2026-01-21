import { EventStatus } from '@flow/shared';
import { ActionOption, IconLibrary, SlideToConfirm, Stack, Text } from '@src/components';
import Button from '@src/components/Button';
import { useTheme } from '@src/theme';
import { Dispatch, ReactElement, useCallback, useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { ModalAction } from './useModalReducer';
import messages from '../eventDetailsMessage';
import optionsMessages from './eventDetailsOptionsMessages';
import { useNavigation } from '@react-navigation/native';
import { FeedStackParamList } from '@src/navigation/types';
import { StackNavigationProp } from '@react-navigation/stack';
import { Alert } from 'react-native';
import { eventsService } from '@src/services';
import { useNotification } from '@src/hooks/useNotification';

interface ModalPropsConfig {
	title: string;
	description: string | ReactElement;
	icon: { name: string; library?: IconLibrary };
	showCloseButton?: boolean;
	height?: number;
}

interface OptionConfig {
	icon: { name: string; library?: IconLibrary };
	label: string;
	children?: ReactElement;
	visible: boolean;
	preventAction?: boolean;
	modalProps?: ModalPropsConfig;
	action?: () => void;
}

interface EventDetailsOptionsViewProps {
	eventId?: string;
	eventStatus?: EventStatus;
	isHost: boolean;
	dispatchModalAction: Dispatch<ModalAction>;
	setIsOpenOptionsModal: (value: boolean) => void;
}

type ScreenNavigationProp = StackNavigationProp<FeedStackParamList, 'EventDetails'>;
const EventDetailsOptionsView = ({
	eventId,
	eventStatus,
	isHost,
	dispatchModalAction,
	setIsOpenOptionsModal,
}: EventDetailsOptionsViewProps) => {
	const [activeView, setActiveView] = useState<ReactElement | null>(null);
	const [isCancelling, setIsCancelling] = useState(false);
	const [isRemovingParticipation, setIsRemovingParticipation] = useState(false);
	const intl = useIntl();
	const { theme } = useTheme();
	const navigation = useNavigation<ScreenNavigationProp>();
	const { showSnackbar } = useNotification();

	const onCancelEvent = useCallback(async () => {
		if (!eventId || isCancelling) return;

		setIsCancelling(true);

		try {
			const response = await eventsService.deleteEvent(eventId);

			if (response.success) {
				setIsOpenOptionsModal(false);
				navigation.navigate('FeedRoot', { refresh: Date.now() }, { pop: true });
				Alert.alert(
					intl.formatMessage(optionsMessages.eventCancelledTitle),
					intl.formatMessage(optionsMessages.eventCancelledMessage),
				);
			} else {
				Alert.alert(
					intl.formatMessage(optionsMessages.errorTitle),
					response.error || intl.formatMessage(optionsMessages.cancelEventErrorMessage),
				);
			}
		} catch (error: any) {
			console.error('Error cancelling event:', error);
			Alert.alert(
				intl.formatMessage(optionsMessages.errorTitle),
				intl.formatMessage(optionsMessages.unexpectedErrorMessage),
			);
		} finally {
			setIsCancelling(false);
		}
	}, [eventId, isCancelling, navigation, setIsOpenOptionsModal, intl]);

	const onRemoveParticipation = useCallback(async () => {
		if (!eventId || isRemovingParticipation) return;

		setIsRemovingParticipation(true);

		try {
			const response = await eventsService.removeParticipation(eventId);

			if (response.success) {
				setIsOpenOptionsModal(false);
				navigation.navigate('FeedRoot', { refresh: Date.now() });
				navigation.reset({
					index: 0,
					routes: [{ name: 'FeedRoot', params: { refresh: Date.now() } }],
				});
				showSnackbar(intl.formatMessage(optionsMessages.participationRemovedMessage), {
					type: 'success',
				});
			} else {
				Alert.alert(
					intl.formatMessage(optionsMessages.errorTitle),
					response.error || intl.formatMessage(optionsMessages.removeParticipationErrorMessage),
				);
			}
		} catch (error: any) {
			console.error('Error removing participation:', error);
			Alert.alert(
				intl.formatMessage(optionsMessages.errorTitle),
				intl.formatMessage(optionsMessages.removeParticipationUnexpectedError),
			);
		} finally {
			setIsRemovingParticipation(false);
		}
	}, [eventId, isRemovingParticipation, navigation, setIsOpenOptionsModal, intl, showSnackbar]);

	const OPTIONS: OptionConfig[] = useMemo(
		() => [
			{
				icon: { name: 'edit' },
				label: intl.formatMessage(messages.optionsMenu.editDetails),
				children: <></>,
				visible: isHost && (eventStatus === EventStatus.UPCOMING || eventStatus === EventStatus.ACTIVE),
				action: () => {
					setIsOpenOptionsModal(false);
					if (eventId) navigation.navigate('EditEvent', { eventId });
				},
			},
			{
				icon: { name: 'person-remove-outline', library: 'ionicons' },
				label: intl.formatMessage(messages.optionsMenu.deleteParticipation),
				children: (
					<Stack direction="horizontal" gap="md" style={{ marginTop: 16, paddingHorizontal: 28 }} debug>
						<Button
							variant="danger"
							onPress={onRemoveParticipation}
							loading={isRemovingParticipation}
							style={{ flexShrink: 1 }}
						>
							{intl.formatMessage(messages.optionsMenu.deleteParticipationButton)}
						</Button>
						<Button
							variant="outline"
							onPress={() => setActiveView(null)}
							disabled={isRemovingParticipation}
							style={{ flexShrink: 1 }}
						>
							{intl.formatMessage(optionsMessages.cancelButton)}
						</Button>
					</Stack>
				),
				preventAction: true,
				visible: eventStatus === EventStatus.COMPLETED,
				modalProps: {
					title: intl.formatMessage(messages.optionsMenu.deleteParticipationTitle),
					description: (
						<Stack gap={0} style={{ paddingHorizontal: 28 }}>
							<Text>{intl.formatMessage(messages.optionsMenu.deleteParticipationDescription)}</Text>
							<Text>• {intl.formatMessage(messages.optionsMenu.deleteParticipationItem1)}</Text>
							<Text>• {intl.formatMessage(messages.optionsMenu.deleteParticipationItem2)}</Text>
							<Text>• {intl.formatMessage(messages.optionsMenu.deleteParticipationItem3)}</Text>
							<Text style={{ marginTop: 12 }}>
								{intl.formatMessage(messages.optionsMenu.deleteParticipationNote)}
								<Text weight="medium" style={{ color: theme.colors.error }}>
									{intl.formatMessage(messages.optionsMenu.deleteParticipationNote2)}
								</Text>
							</Text>
						</Stack>
					),
					icon: { name: 'alert-circle', library: 'feather' },
					showCloseButton: true,
					height: 0.45,
				},
			},
			{
				icon: { name: 'cancel', library: 'material-community' },
				label: intl.formatMessage(messages.optionsMenu.cancelEvent),
				children: (
					<SlideToConfirm
						onConfirm={onCancelEvent}
						text={intl.formatMessage(messages.optionsMenu.cancelEventButton)}
						loading={isCancelling}
						style={{ marginTop: 16 }}
					/>
				),
				preventAction: true,
				visible: eventStatus === EventStatus.UPCOMING && isHost,
				modalProps: {
					title: intl.formatMessage(messages.optionsMenu.cancelEventTitle),
					description: (
						<Stack gap={0}>
							<Text>{intl.formatMessage(messages.optionsMenu.cancelEventDescription)}</Text>
							<Text style={{ marginTop: 12 }}>
								{intl.formatMessage(messages.optionsMenu.cancelEventAction)}
							</Text>
							<Text>
								• {intl.formatMessage(messages.optionsMenu.cancelEventActionItem1, { guestsNumber: 0 })}
							</Text>
							<Text>• {intl.formatMessage(messages.optionsMenu.cancelEventActionItem2)}</Text>
							<Text style={{ color: theme.colors.error }}>
								• {intl.formatMessage(messages.optionsMenu.cancelEventActionItem3)}
							</Text>
							<Text style={{ marginTop: 12 }}>
								{intl.formatMessage(messages.optionsMenu.cancelEventNote)}
							</Text>
						</Stack>
					),
					icon: { name: 'alert-circle', library: 'feather' },
					showCloseButton: true,
				},
			},
			{
				icon: { name: 'exit-run', library: 'material-community' },
				label: intl.formatMessage(messages.optionsMenu.leaveEvent),
				children: <></>, //TODO: Missing component for performing action
				preventAction: true,
				visible: (eventStatus === EventStatus.UPCOMING || eventStatus === EventStatus.ACTIVE) && !isHost,
				modalProps: {
					title: intl.formatMessage(messages.optionsMenu.leaveEventTitle),
					description: (
						<Stack gap={0} style={{ paddingHorizontal: 28 }}>
							<Text>{intl.formatMessage(messages.optionsMenu.leaveEventDescription)}</Text>
						</Stack>
					),
					icon: { name: 'alert-circle', library: 'feather' },
					showCloseButton: true,
				},
			},
		],
		[
			eventStatus,
			isHost,
			intl,
			theme.colors.error,
			onCancelEvent,
			isCancelling,
			onRemoveParticipation,
			isRemovingParticipation,
		],
	);

	useEffect(() => {
		return () => {
			dispatchModalAction({ type: 'RESET' });
		};
	}, []);

	if (activeView) return activeView;

	return (
		<Stack>
			{OPTIONS.map((option) => {
				if (!option.visible) return null;
				return (
					<ActionOption
						key={option.icon.name}
						label={option.label}
						icon={option.icon}
						onPress={() => {
							if (option?.modalProps) {
								dispatchModalAction({
									type: 'SET_ALL',
									payload: {
										icon: option.modalProps.icon,
										title: option.modalProps.title,
										description: option.modalProps.description,
										showCloseButton: option.modalProps.showCloseButton,
										height: option.modalProps?.height,
									},
								});
							}
							if (option?.children) {
								setActiveView(option?.children);
							}
							if (option?.action) {
								option.action();
							}
						}}
						color={option?.preventAction ? theme.colors.error : undefined}
					/>
				);
			})}
		</Stack>
	);
};

export default EventDetailsOptionsView;
