import React, { useState, useRef, useMemo, useCallback } from 'react';
import {
	View,
	ScrollView,
	StyleSheet,
	NativeSyntheticEvent,
	NativeScrollEvent,
	Animated,
	ViewStyle,
	TextStyle,
	Linking,
	Pressable,
	Alert,
} from 'react-native';
import { Text, Icon } from '@src/components/base';
import { useTheme } from '@src/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useIntl } from 'react-intl';
import termsConditionsMessages from './termsConditionsMessages';

interface LegalDocumentViewerProps {
	termsContent: string;
	privacyContent: string;
	onScrollComplete: (isComplete: boolean) => void;
	scrollThreshold?: number;
}

const LegalDocumentViewer = ({
	termsContent,
	privacyContent,
	onScrollComplete,
	scrollThreshold = 50,
}: LegalDocumentViewerProps) => {
	const { theme } = useTheme();
	const intl = useIntl();
	const scrollViewRef = useRef<ScrollView>(null);
	const [hasScrolledToEnd, setHasScrolledToEnd] = useState(false);
	const fadeAnim = useRef(new Animated.Value(1)).current;

	const handleOpenPrivacyPolicy = useCallback(async () => {
		const url = 'https://joinflow.app/privacy';
		try {
			const supported = await Linking.canOpenURL(url);
			if (supported) {
				await Linking.openURL(url);
			} else {
				Alert.alert('Error', 'Unable to open the privacy policy link');
			}
		} catch (error) {
			Alert.alert('Error', 'Failed to open the privacy policy link');
		}
	}, []);

	const handleScroll = useCallback(
		(event: NativeSyntheticEvent<NativeScrollEvent>) => {
			const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
			const distanceFromBottom = contentSize.height - layoutMeasurement.height - contentOffset.y;

			if (distanceFromBottom <= scrollThreshold && !hasScrolledToEnd) {
				setHasScrolledToEnd(true);
				onScrollComplete(true);

				Animated.timing(fadeAnim, {
					toValue: 0,
					duration: 300,
					useNativeDriver: true,
				}).start();
			}
		},
		[hasScrolledToEnd, onScrollComplete, scrollThreshold, fadeAnim],
	);

	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					flex: 1,
					position: 'relative',
				} as ViewStyle,
				scrollView: {
					flex: 1,
				} as ViewStyle,
				scrollContent: {
					paddingBottom: theme.spacing['3xl'],
				} as ViewStyle,
				sectionContainer: {
					marginBottom: theme.spacing.xl,
				} as ViewStyle,
				sectionHeader: {
					flexDirection: 'row',
					alignItems: 'center',
					marginBottom: theme.spacing.lg,
					paddingBottom: theme.spacing.sm,
					borderBottomWidth: 1,
					borderBottomColor: theme.colors.borderDefault,
				} as ViewStyle,
				sectionIconContainer: {
					width: 32,
					height: 32,
					borderRadius: 8,
					backgroundColor: theme.colors.primarySelected,
					justifyContent: 'center',
					alignItems: 'center',
					marginRight: theme.spacing.sm,
				} as ViewStyle,
				documentContent: {
					color: theme.colors.textSecondary,
					fontSize: 13,
					lineHeight: 20,
				} as TextStyle,
				divider: {
					height: 1,
					backgroundColor: theme.colors.borderDefault,
					marginVertical: theme.spacing.xl,
				} as ViewStyle,
				gradientOverlay: {
					position: 'absolute',
					bottom: 0,
					left: 0,
					right: 0,
					height: 60,
					pointerEvents: 'none',
				} as ViewStyle,
				scrollIndicator: {
					position: 'absolute',
					bottom: theme.spacing.sm,
					alignSelf: 'center',
					flexDirection: 'row',
					alignItems: 'center',
					backgroundColor: theme.colors.surfaceVariant,
					paddingHorizontal: theme.spacing.md,
					paddingVertical: theme.spacing.xs,
					borderRadius: 16,
					borderWidth: 1,
					borderColor: theme.colors.borderDefault,
				} as ViewStyle,
				privacyLinkContainer: {
					marginTop: theme.spacing.md,
					paddingTop: theme.spacing.md,
					borderTopWidth: 1,
					borderTopColor: theme.colors.borderDefault,
				} as ViewStyle,
				privacyLink: {
					flexDirection: 'row',
					alignItems: 'center',
					paddingVertical: theme.spacing.sm,
					paddingHorizontal: theme.spacing.md,
					backgroundColor: theme.colors.surfaceVariant,
					borderRadius: 8,
					borderWidth: 1,
					borderColor: theme.colors.borderDefault,
				} as ViewStyle,
				privacyLinkText: {
					color: theme.colors.primary,
					fontSize: 14,
					fontWeight: '600',
					marginLeft: theme.spacing.xs,
				} as TextStyle,
			}),
		[theme],
	);

	return (
		<View style={styles.container}>
			<ScrollView
				ref={scrollViewRef}
				style={styles.scrollView}
				contentContainerStyle={styles.scrollContent}
				onScroll={handleScroll}
				scrollEventThrottle={16}
				showsVerticalScrollIndicator={false}
			>
				{/* Terms and Conditions */}
				<View style={styles.sectionContainer}>
					<View style={styles.sectionHeader}>
						<View style={styles.sectionIconContainer}>
							<Icon name="document-text-outline" size="sm" color={theme.colors.primary} />
						</View>
						<Text weight="semibold" size="lg">
							Terms and Conditions
						</Text>
					</View>
					<Text style={styles.documentContent}>{termsContent}</Text>
				</View>

				<View style={styles.divider} />

				{/* Privacy Policy */}
				<View style={styles.sectionContainer}>
					<View style={styles.sectionHeader}>
						<View style={styles.sectionIconContainer}>
							<Icon name="shield-checkmark-outline" size="sm" color={theme.colors.primary} />
						</View>
						<Text weight="semibold" size="lg">
							Privacy Policy
						</Text>
					</View>
					<Text style={styles.documentContent}>{privacyContent}</Text>

					<View style={styles.privacyLinkContainer}>
						<Pressable style={styles.privacyLink} onPress={handleOpenPrivacyPolicy}>
							<Icon name="open-outline" size="sm" color={theme.colors.primary} />
							<Text style={styles.privacyLinkText}>
								{intl.formatMessage(termsConditionsMessages.viewFullPrivacyPolicy)}
							</Text>
						</Pressable>
					</View>
				</View>
			</ScrollView>

			<Animated.View style={[styles.gradientOverlay, { opacity: fadeAnim }]}>
				<LinearGradient colors={['transparent', theme.colors.background]} style={{ flex: 1 }} />
			</Animated.View>

			<Animated.View style={[styles.scrollIndicator, { opacity: fadeAnim }]}>
				<Icon name="chevron-down" size="sm" color={theme.colors.textOnSurface} />
				<Text
					size="sm"
					style={{ marginLeft: theme.spacing.xs, color: theme.colors.textOnSurface } as TextStyle}
				>
					Scroll to read
				</Text>
			</Animated.View>
		</View>
	);
};

export default LegalDocumentViewer;
