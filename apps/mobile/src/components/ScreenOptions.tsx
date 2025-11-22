import { Pressable, View } from 'react-native';
import { Icon, Stack, Text, SkeletonItem } from './base';
import { useNavigation } from '@react-navigation/native';
import { IconLibrary } from './base/Icon';
import { useTheme } from '@src/theme';
import { useMemo } from 'react';
import { defineMessages, FormattedMessage } from 'react-intl';
import { TitleConfig } from '@src/contexts/LayoutContext';

interface ScreenOption {
	label: string;
	icon: {
		name: string;
		library?: IconLibrary;
	};
	onPress: () => void;
}

export interface OnGoBackProps {
	icon?: {
		name: string;
		library?: IconLibrary;
	};
	onPress?: () => void;
	hide?: boolean;
}

interface ScreenOptionsProps {
	title?: string;
	titleConfig?: TitleConfig;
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
	titleConfig,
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

	const renderTitle = () => {
		if (titleConfig?.isLoading) {
			return <SkeletonItem height={20} width={200} borderRadius={4} />;
		}
		if (titleConfig?.customText) {
			return (
				<Text size="3xl" weight="bold" style={{ flexShrink: 1 }} numberOfLines={1}>
					{titleConfig.customText}
				</Text>
			);
		}

		if (title && title in messages) {
			return (
				<Text size="3xl" weight="bold" style={{ flexShrink: 1 }} numberOfLines={1}>
					<FormattedMessage {...messages[title as keyof typeof messages]} />
				</Text>
			);
		}

		return null;
	};

	return (
		<Stack
			direction="horizontal"
			justify="space-between"
			spacing={{ paddingHorizontal: 'xl', paddingVertical: 'xs' }}
		>
			<Stack direction="horizontal" align="center" gap="sm" flex={1}>
				<View style={{ width: 24 }}>
					{shouldGoBack && !onGoBack?.hide && navigation.canGoBack() && (
						<Pressable onPress={onPressGoBack} hitSlop={8}>
							<Icon
								name={onGoBack?.icon?.name ?? 'chevron-back'}
								library={onGoBack?.icon?.library}
								size="lg"
							/>
						</Pressable>
					)}
				</View>
				{renderTitle()}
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
