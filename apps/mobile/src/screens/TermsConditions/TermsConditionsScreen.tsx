import { Alert } from 'react-native';
import { useState, useMemo } from 'react';
import OnboardingTemplate from '../Templates/Onboarding/OnboardingTemplate';
import termsConditionsMessages from './termsConditionsMessages';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { authService } from '@src/services/authService';
import { analyticsService } from '@src/services';
import BottomSheet from '@src/components/BottomSheet';
import { Text } from '@src/components/base/Text';
import { Button, Stack } from '@src/components';
import { FormattedMessage, useIntl } from 'react-intl';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '@src/navigation/types';
import LegalDocumentViewer from './LegalDocumentViewer';
import getLegalContent, { LEGAL_VERSION } from './legalContent';
import { useLanguage } from '@src/contexts/LanguageContext';

type TermsConditionsScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'TermsConditions'>;

const TermsConditionsScreen = () => {
	const navigation = useNavigation<TermsConditionsScreenNavigationProp>();
	const intl = useIntl();
	const { locale } = useLanguage();
	const [isLoading, setIsLoading] = useState(false);
	const [showExitModal, setShowExitModal] = useState(false);
	const [hasReadDocuments, setHasReadDocuments] = useState(false);

	// Get legal content in the user's selected language
	const legalContent = useMemo(() => getLegalContent(locale), [locale]);

	const handleAcceptTerms = async () => {
		setIsLoading(true);
		try {
			const response = await authService.acceptTerms(LEGAL_VERSION);

			if (response.success) {
				await analyticsService.track('onboarding_terms_accepted', {});

				await analyticsService.track('onboarding_completed', {
					//TODO: Implement timer from WelcomeScreen
					total_time_seconds: 0,
					had_errors: false,
				});

				const rootNavigation = navigation.getParent();
				if (rootNavigation) {
					rootNavigation.dispatch(
						CommonActions.reset({
							index: 0,
							routes: [{ name: 'Main' }],
						}),
					);
				}
			} else {
				Alert.alert('Error', response.error || 'Failed to accept terms. Please try again.');
			}
		} catch (error) {
			Alert.alert('Error', 'Network error. Please try again.');
		} finally {
			setIsLoading(false);
		}
	};

	const handleCancel = () => {
		setShowExitModal(true);
	};

	const handleContinueSetup = () => {
		setShowExitModal(false);
	};

	const handleScrollComplete = (isComplete: boolean) => {
		setHasReadDocuments(isComplete);
	};

	const primaryAction = {
		id: 1,
		label: termsConditionsMessages.primaryAction,
		onPress: handleAcceptTerms,
		disabled: isLoading || !hasReadDocuments,
		loading: isLoading,
		icon: { name: 'checkmark-circle-outline' },
	};

	const secondaryAction = [
		{
			id: 2,
			label: termsConditionsMessages.secondaryAction,
			onPress: handleCancel,
			disabled: isLoading,
			loading: false,
		},
	];

	return (
		<>
			<OnboardingTemplate
				icon={{ name: 'document-text-outline' }}
				title={termsConditionsMessages.title}
				description={termsConditionsMessages.description}
				primaryAction={primaryAction}
				secondaryActions={secondaryAction}
				expandContent
			>
				<LegalDocumentViewer
					termsContent={legalContent.termsAndConditions}
					privacyContent={legalContent.privacyPolicy}
					onScrollComplete={handleScrollComplete}
				/>
			</OnboardingTemplate>

			<BottomSheet
				title={intl.formatMessage(termsConditionsMessages.modalTitle)}
				visible={showExitModal}
				onClose={handleContinueSetup}
				icon={{ name: 'warning-outline' }}
				isExpandable={false}
				minHeight={0.4}
			>
				<Stack align="center">
					<Text size="md" style={{ marginBottom: 24 }}>
						<FormattedMessage {...termsConditionsMessages.modalDescription} />
					</Text>

					<Button
						onPress={handleAcceptTerms}
						variant="primary"
						style={{ marginBottom: 8 }}
						disabled={isLoading}
						loading={isLoading}
					>
						<FormattedMessage {...termsConditionsMessages.modalAcceptButton} />
					</Button>

					<Button onPress={() => navigation.goBack()} variant="secondary">
						<FormattedMessage {...termsConditionsMessages.modalBackButton} />
					</Button>
				</Stack>
			</BottomSheet>
		</>
	);
};
export default TermsConditionsScreen;
