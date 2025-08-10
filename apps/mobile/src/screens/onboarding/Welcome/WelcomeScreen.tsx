import { Container } from '@src/components/base/Container';
import { Text } from '@src/components/base/Text';
import { Image } from 'react-native';
import { useIntl } from 'react-intl';
import welcomeMessages from './welcomeMessages';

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
				<Text weight="semibold" size="6xl">
					{intl.formatMessage(welcomeMessages.title)}{' '}
					<Text weight="bold" size="6xl">
						{intl.formatMessage(welcomeMessages.appName)}
					</Text>
				</Text>
				<Text size="xl" align="center">
					{intl.formatMessage(welcomeMessages.subtitle)}
				</Text>
			</Container>
		</>
	);
};
export default WelcomeScreen;
