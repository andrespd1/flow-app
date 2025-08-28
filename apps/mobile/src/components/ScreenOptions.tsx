import { Pressable, View } from 'react-native';
import { Icon, Stack, Text } from './base';
import { useNavigation, useRoute } from '@react-navigation/native';
import { IconLibrary } from './base/Icon';
import { useTheme } from '@src/theme';

interface ScreenOption {
	label: string;
	icon: {
		name: string;
		library?: IconLibrary;
	};
	onPress: () => void;
}

interface ScreenOptionsProps {
	options?: ScreenOption[];
	hideNotifications?: boolean;
}

const ScreenOptions = ({ options, hideNotifications = false }: ScreenOptionsProps) => {
	const navigation = useNavigation();
	const route = useRoute();
	const { theme } = useTheme();

	return (
		<Stack
			direction="horizontal"
			justify="space-between"
			spacing={{ paddingHorizontal: 'xl', paddingVertical: 'xs' }}
		>
			<Stack direction="horizontal" align="center" gap="sm" flex={1}>
				<View style={{ width: 24 }}>
					{navigation.canGoBack() && (
						<Pressable
							onPress={() => {
								navigation.goBack();
							}}
							hitSlop={8}
						>
							<Icon name="chevron-back" size="lg" />
						</Pressable>
					)}
				</View>
				<Text size="3xl" weight="bold">
					{route.name}
				</Text>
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
