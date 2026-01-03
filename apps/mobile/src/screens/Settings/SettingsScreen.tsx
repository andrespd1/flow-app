import { useState, useCallback } from 'react';
import { ScrollView, StyleSheet, View, Alert, Pressable, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import * as Sentry from '@sentry/react-native';
import { Container, Stack, Text, Icon } from '@src/components';
import ActionOption from '@src/components/ActionOption';
import { useTheme } from '@src/theme';
import { useIntl } from 'react-intl';
import { settingsMessages } from './settingsMessages';
import { ProfileStackParamList } from '@src/navigation/types';
import { BASE_COLORS } from '@src/theme/colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { settingsSections, SettingItem } from './options';
import * as Application from 'expo-application';

const HIT_SLOP = 15;

type SettingsScreenNavigationProp = StackNavigationProp<ProfileStackParamList, 'Settings'>;

export default function SettingsScreen() {
	// Context hooks
	const { theme } = useTheme();
	const intl = useIntl();
	const navigation = useNavigation<SettingsScreenNavigationProp>();
	const { height: windowHeight } = useWindowDimensions();
	const insets = useSafeAreaInsets();

	// State
	const [showAdvanced, setShowAdvanced] = useState(false);
	const [activeBottomSheet, setActiveBottomSheet] = useState<string | null>(null);

	// Derived values
	const regularSections = settingsSections.filter((section) => section.key !== 'advanced');
	const advancedSection = settingsSections.find((section) => section.key === 'advanced');

	// Callbacks
	const handleAdvancedToggle = useCallback(() => {
		setShowAdvanced((prev) => !prev);
	}, []);

	const handleItemPress = useCallback(
		(item: SettingItem) => {
			switch (item.type) {
				case 'bottomSheet':
					setActiveBottomSheet(item.key);
					break;
				case 'navigation':
					navigation.navigate(item.screen as any, item.params);
					break;
				case 'alert':
					Alert.alert(item.alertTitle, item.alertMessage);
					break;
				case 'action':
					if (item.actionKey === 'reportBug') {
						Sentry.showFeedbackWidget();
					}
					break;
			}
		},
		[navigation],
	);

	const handleCloseBottomSheet = useCallback(() => {
		setActiveBottomSheet(null);
	}, []);

	return (
		<Container layout={{ flex: 1 }} style={{ backgroundColor: theme.colors.background }}>
			<ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
				<Stack
					gap="xl"
					spacing={{ paddingTop: '2xl' }}
					style={{ height: windowHeight - insets.bottom - insets.top - 150 }}
				>
					{regularSections.map((section) => (
						<View key={section.key}>
							<Text
								size="sm"
								weight="semibold"
								style={[styles.sectionHeader, { color: theme.colors.textSecondary }]}
							>
								{intl.formatMessage(section.labelMessage)}
							</Text>
							<Stack gap="md">
								{section.items.map((item) => (
									<ActionOption
										key={item.key}
										label={intl.formatMessage(item.labelMessage)}
										icon={item.icon}
										onPress={() => handleItemPress(item)}
										color={item.color}
										backgroundColor={theme.colors.surface}
									/>
								))}
							</Stack>
						</View>
					))}
				</Stack>
				<Stack gap="md" align="center" justify="center" style={styles.footer}>
					<Text size="sm" style={{ color: BASE_COLORS.neutral300 }}>
						{intl.formatMessage(settingsMessages.version, {
							version: Application.nativeApplicationVersion,
						})}
					</Text>
					<Pressable onPress={handleAdvancedToggle} hitSlop={HIT_SLOP}>
						<View style={styles.footerRow}>
							<Text
								size="sm"
								weight="medium"
								style={{ color: BASE_COLORS.neutral300, textDecorationLine: 'underline' }}
							>
								{intl.formatMessage(settingsMessages.advancedOptions)}
							</Text>
							<Icon
								name={showAdvanced ? 'chevron-up' : 'chevron-down'}
								size="sm"
								color={BASE_COLORS.neutral300}
							/>
						</View>
					</Pressable>
				</Stack>
				{/* Advanced Options - Below footer, requires scroll */}
				{showAdvanced && advancedSection && (
					<Stack gap="md" style={styles.advancedSection}>
						{advancedSection.items.map((item) => (
							<ActionOption
								key={item.key}
								label={intl.formatMessage(item.labelMessage)}
								icon={item.icon}
								color={item.color}
								onPress={() => handleItemPress(item)}
								backgroundColor={theme.colors.surface}
							/>
						))}
					</Stack>
				)}
			</ScrollView>

			{/* Render active bottom sheets */}
			{settingsSections
				.flatMap((section) => section.items)
				.map((item) => {
					if (item.type === 'bottomSheet') {
						const BottomSheetComponent = item.bottomSheetComponent;
						return (
							<BottomSheetComponent
								key={item.key}
								visible={activeBottomSheet === item.key}
								onClose={handleCloseBottomSheet}
							/>
						);
					}
					return null;
				})}
		</Container>
	);
}

const styles = StyleSheet.create({
	scrollView: {
		paddingHorizontal: 16,
	},
	sectionHeader: {
		textTransform: 'uppercase',
		letterSpacing: 0.5,
		marginBottom: 12,
	},
	footer: {
		height: 60,
	},
	footerRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 4,
	},
	advancedSection: {
		marginTop: 16,
		marginBottom: 24,
	},
});
