import { Container } from '@src/components/base/Container';
import { Text } from '@src/components/base/Text';
import { Image } from 'react-native';
import { FormattedMessage, useIntl } from 'react-intl';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import welcomeMessages from './welcomeMessages';
import Button from '@src/components/Button';
import { AuthStackParamList } from '@src/navigation/types';
import { useAuth } from '@src/contexts/AuthContext';
import { analyticsService } from '@src/services';
import { useCallback } from 'react';

type WelcomeScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Welcome'>;
const WelcomeScreen = () => {
	const intl = useIntl();
	const navigation = useNavigation<WelcomeScreenNavigationProp>();
	const { needsProfileCompletion, needsTermsAcceptance } = useAuth();

	useFocusEffect(
		useCallback(() => {
			analyticsService.track('onboarding_started', {});
		}, [])
	);

	const handleGetStarted = () => {
		if (needsProfileCompletion) {
			navigation.navigate('CompleteProfile');
		} else if (needsTermsAcceptance) {
			navigation.navigate('TermsConditions');
		} else {
			navigation.navigate('UserAuth');
		}
	};

	return (
		<>
			<Container safeAreaEdges={['top']} safeArea center>
				<Image source={require('@assets/images/friends-selfie.png')} />
			</Container>
			<Container
				layout={{ flex: false }}
				safeAreaEdges={['bottom']}
				spacing={{ paddingHorizontal: 'lg', paddingBottom: '4xl' }}
				center
				safeArea
			>
				<Container layout={{ flex: false }} spacing={{ marginBottom: '5xl' }} center>
					<Text weight="semibold" size="6xl">
						<FormattedMessage {...welcomeMessages.title} />{' '}
						<Text weight="bold" size="6xl">
							<FormattedMessage {...welcomeMessages.appName} />
						</Text>
					</Text>
					<Text size="xl" align="center">
						{intl.formatMessage(welcomeMessages.subtitle)}
					</Text>
				</Container>
				<Button onPress={handleGetStarted}>
					<FormattedMessage {...welcomeMessages.getStarted} />
				</Button>
			</Container>
		</>
	);
};
export default WelcomeScreen;
