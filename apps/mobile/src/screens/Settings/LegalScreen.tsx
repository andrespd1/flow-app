import { useMemo } from 'react';
import { View, ScrollView, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Container, Text, Icon } from '@src/components';
import { useTheme } from '@src/theme';
import getLegalContent, { LEGAL_VERSION } from '../TermsConditions/legalContent';
import { useLanguage } from '@src/contexts/LanguageContext';

export default function LegalScreen() {
	const { theme } = useTheme();
	const { locale } = useLanguage();

	const legalContent = useMemo(() => getLegalContent(locale), [locale]);

	const styles = useMemo(
		() =>
			StyleSheet.create({
				scrollView: {
					flex: 1,
				} as ViewStyle,
				scrollContent: {
					padding: theme.spacing.lg,
					paddingBottom: theme.spacing['3xl'],
				} as ViewStyle,
				versionBadge: {
					flexDirection: 'row',
					alignItems: 'center',
					alignSelf: 'flex-start',
					backgroundColor: theme.colors.primarySelected,
					paddingHorizontal: theme.spacing.md,
					paddingVertical: theme.spacing.xs,
					borderRadius: 12,
					marginBottom: theme.spacing.xl,
					gap: theme.spacing.xs,
				} as ViewStyle,
				versionText: {
					color: theme.colors.primary,
					fontSize: 12,
				} as TextStyle,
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
			}),
		[theme],
	);

	return (
		<Container layout={{ flex: 1 }}>
			<ScrollView
				style={styles.scrollView}
				contentContainerStyle={styles.scrollContent}
				showsVerticalScrollIndicator={false}
			>
				<View style={styles.versionBadge}>
					<Icon name="information-circle-outline" size="xs" color={theme.colors.primary} />
					<Text style={styles.versionText} weight="medium">
						v{LEGAL_VERSION} · {legalContent.lastUpdated}
					</Text>
				</View>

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
					<Text style={styles.documentContent}>{legalContent.termsAndConditions}</Text>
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
					<Text style={styles.documentContent}>{legalContent.privacyPolicy}</Text>
				</View>
			</ScrollView>
		</Container>
	);
}
