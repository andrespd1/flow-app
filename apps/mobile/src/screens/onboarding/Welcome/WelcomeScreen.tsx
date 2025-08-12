import { Container } from '@src/components/base/Container';
import { Text } from '@src/components/base/Text';
import { Image } from 'react-native';
import { FormattedMessage, useIntl } from 'react-intl';
import welcomeMessages from './welcomeMessages';
import Button from '@src/components/Button';
import { FontSizeReference, SpacingReference } from '@src/theme';

const WelcomeScreen = () => {
	const intl = useIntl();

	return (
		<>
			<Container safeAreaEdges={['top']} safeArea center>
				<Image source={require('@assets/images/friends-selfie.png')} />
			</Container>
			<Container
				flex={false}
				safeAreaEdges={['bottom']}
				paddingHorizontal="lg"
				paddingBottom="4xl"
				center
				safeArea
			>
				<Container flex={false} marginBottom={SpacingReference['5xl']} center>
					<Text weight="semibold" size={FontSizeReference['6xl']}>
						<FormattedMessage {...welcomeMessages.title} />{' '}
						<Text weight="bold" size={FontSizeReference['6xl']}>
							<FormattedMessage {...welcomeMessages.appName} />
						</Text>
					</Text>
					<Text size={FontSizeReference.xl} align="center">
						{intl.formatMessage(welcomeMessages.subtitle)}
					</Text>
				</Container>
				<Button>
					<FormattedMessage {...welcomeMessages.getStarted} />
				</Button>
			</Container>
		</>
	);
};
export default WelcomeScreen;
