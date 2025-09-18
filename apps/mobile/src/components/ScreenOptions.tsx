import { Pressable, View } from 'react-native';
import { Icon, Stack, Text } from './base';
import { useNavigation } from '@react-navigation/native';
import { IconLibrary } from './base/Icon';
import { useTheme } from '@src/theme';
import { useMemo } from 'react';
import { defineMessages, FormattedMessage, MessageDescriptor } from 'react-intl';

interface ScreenOption {
	label: string;
	icon: {
		name: string;
		library?: IconLibrary;
	};
	onPress: () => void;
}

export interface OnGoBackProps {
	icon: {
		name: string;
		library?: IconLibrary;
	};
	onPress: () => void;
}

interface ScreenOptionsProps {
	title?: string;
	options?: ScreenOption[];
	hideNotifications?: boolean;
	shouldGoBack: boolean;
	onGoBack?: OnGoBackProps | null;
}

const SCOPE = 'flow.components.ScreenOptions';
const messages = defineMessages({
	Feed: {
		id: `${SCOPE}.feed`,
		defaultMessage: 'Feed',
	},
	CreateEvent: {
		id: `${SCOPE}.createEvent`,
		defaultMessage: 'Create event',
	},
});

const ScreenOptions = ({
	title,
	options,
	hideNotifications = false,
	shouldGoBack,
	onGoBack,
}: ScreenOptionsProps) => {
	const navigation = useNavigation();
	const { theme } = useTheme();

	const onPressGoBack = useMemo(() => {
		return onGoBack
			? onGoBack.onPress
			: () => {
					navigation.goBack();
			  };
	}, [onGoBack]);

	return (
		<Stack
			direction="horizontal"
			justify="space-between"
			spacing={{ paddingHorizontal: 'xl', paddingVertical: 'xs' }}
		>
			<Stack direction="horizontal" align="center" gap="sm" flex={1}>
				<View style={{ width: 24 }}>
					{shouldGoBack && navigation.canGoBack() && (
						<Pressable onPress={onPressGoBack} hitSlop={8}>
							<Icon
								name={onGoBack?.icon.name ?? 'chevron-back'}
								library={onGoBack?.icon?.library}
								size="lg"
							/>
						</Pressable>
					)}
				</View>
				{title && title in messages && (
					<Text size="3xl" weight="bold">
						<FormattedMessage {...messages[title as keyof typeof messages]} />
					</Text>
				)}
			</Stack>
			<Stack direction="horizontal" align="center" gap="xl" justify="end">
				{!hideNotifications && (
					<Pressable onPress={() => {}} hitSlop={8}>
						<Icon name={'notifications-outline'} size="lg" color={theme.colors.textTertiary} />
					</Pressable>
				)}
				{options?.map((option) => (
					<Pressable key={option.label} onPress={option.onPress} hitSlop={8}>
						<Icon name={option.icon.name} library={option?.icon.library} size="lg" />
					</Pressable>
				))}
			</Stack>
		</Stack>
	);
};
export default ScreenOptions;
