import { Button, Icon } from '@src/components';
import { Container } from '@src/components/base/Container';
import { Column, Text } from '@src/components/base';
import { Stack } from '@src/components/base/Stack';
import { useTheme } from '@src/theme';
import { FormattedMessage } from 'react-intl';
import authMessages from './authMessages';

const AuthScreen = () => {
	const { theme } = useTheme();

	return (
		<Container spacing={{ paddingHorizontal: '2xl', paddingTop: '3xl' }} safeArea>
			<Stack spacing="xl">
				<Icon name="cellphone" size="4xl" circle={{ size: 60, color: theme.colors.primarySelected }} />
				<Text weight="bold" size="6xl">
					<FormattedMessage {...authMessages.title} />
				</Text>
				<Text size="xl">
					<FormattedMessage {...authMessages.description} />
				</Text>
			</Stack>
			<Column align="center" justify="end" style={{ paddingBottom: 40 }} flex>
				<Button>
					<FormattedMessage {...authMessages.sendCodeBtn} />
				</Button>
				<Button variant="secondary">
					<FormattedMessage {...authMessages.callMe} />
				</Button>
				<Button variant="secondary">
					<FormattedMessage {...authMessages.sendViaWhatsapp} />
				</Button>
			</Column>
		</Container>
	);
};
export default AuthScreen;
