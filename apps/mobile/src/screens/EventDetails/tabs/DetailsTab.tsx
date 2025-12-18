import { Card, Stack, Text, UserAvatar } from '@src/components';
import { useEventDetails } from '../EventDetailsContext';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { DARK_MAP_STYLE } from '@src/constants';
import { View } from 'react-native';
import { useTheme } from '@src/theme';
import { Image } from 'expo-image';
import { FormattedMessage, useIntl } from 'react-intl';
import { formatEventDateTimeRange, formatWeatherDate } from '@src/utils/dateUtils';
import eventDetailsMessage from '../eventDetailsMessage';

const DetailsTab = () => {
	const { details } = useEventDetails();
	const { theme } = useTheme();
	const intl = useIntl();

	const mapRegion = {
		latitude: details?.locationPlace?.latitude ?? 0,
		longitude: details?.locationPlace?.longitude ?? 0,
		latitudeDelta: 0.01,
		longitudeDelta: 0.01,
	};

	return (
		<Stack justify="center" align="center" gap="2xl" spacing={{ paddingTop: 'lg', padding: 'xl' }}>
			<Stack style={{ width: '100%' }}>
				{/* Host badge */}
				<Stack direction="horizontal" gap="sm" justify="center" align="center">
					<Text>
						<FormattedMessage {...eventDetailsMessage.detailsTab.hostedBy} />
					</Text>
					{/* Host' data */}
					<UserAvatar
						name={details?.creator.name}
						profilePictureUrl={details?.creator.profilePhotoUrl}
						bold
					/>
				</Stack>
				{/* Description */}
				<Text>{details?.description}</Text>
			</Stack>
			<Card
				icon={{ name: 'calendar-outline' }}
				title={intl.formatMessage(eventDetailsMessage.detailsTab.dateTime)}
			>
				<Text>
					{details?.startDateUtc && details?.endDateUtc
						? formatEventDateTimeRange(details.startDateUtc, details.endDateUtc, intl)
						: details?.startDateUtc}
				</Text>
			</Card>
			{details?.locationPlace && (
				<Card
					icon={{ name: 'pin-outline' }}
					title={intl.formatMessage(eventDetailsMessage.detailsTab.location)}
					spacing={{ paddingTop: 'xl' }}
				>
					<Stack gap="xs" align="center" justify="center">
						<Text>{details?.locationPlace.displayName}</Text>
						{details?.locationDetails && <Text>{details?.locationDetails}</Text>}
						<Text
							style={{ color: theme.colors.textTertiary }}
						>{`${details?.locationPlace.city}, ${details?.locationPlace.state} - ${details?.locationPlace.country}`}</Text>
					</Stack>
					<View
						style={{
							width: '100%',
							height: 125,
							borderBottomLeftRadius: 12,
							borderBottomRightRadius: 12,
							overflow: 'hidden',
						}}
					>
						<MapView
							style={{ width: '100%', height: '100%' }}
							provider={PROVIDER_GOOGLE}
							customMapStyle={DARK_MAP_STYLE}
							scrollEnabled={false}
							pitchEnabled={false}
							rotateEnabled={false}
							toolbarEnabled={false}
							zoomEnabled={false}
							region={mapRegion}
							initialRegion={mapRegion}
						>
							<Marker
								coordinate={{
									latitude: details?.locationPlace.latitude,
									longitude: details?.locationPlace.longitude,
								}}
								pinColor={theme.colors.primary}
							/>
						</MapView>
					</View>
				</Card>
			)}

			{details?.weather && (
				<Card
					icon={{ name: 'cloudy-outline' }}
					title={intl.formatMessage(eventDetailsMessage.detailsTab.weather)}
				>
					{/* Weather Item */}
					<Stack gap={'sm'}>
						<Text align="center">
							{details?.startDateUtc ? formatWeatherDate(details.startDateUtc, intl) : ''}
						</Text>
						<Stack direction="horizontal" align="center" justify="center" gap={'xs'}>
							<Image
								source={`https://openweathermap.org/img/wn/${details?.weather?.icon}@2x.png`}
								style={{ width: 64, height: 64 }}
								contentFit="cover"
							/>
							<Stack direction="horizontal" align="center" justify="center" gap={'xs'}>
								<Text size="3xl" weight="semibold">
									{`${details?.weather?.temperature}˚`}
								</Text>
								<Stack gap={0}>
									<Text>{details?.weather?.condition ?? 'Clear'}</Text>
									<Text>{`${intl.formatMessage(eventDetailsMessage.detailsTab.highTemp)}${
										details?.weather?.maxTemperature
									}˚ ${intl.formatMessage(eventDetailsMessage.detailsTab.lowTemp)}${
										details?.weather?.minTemperature
									}˚`}</Text>
								</Stack>
							</Stack>
						</Stack>
					</Stack>
				</Card>
			)}
		</Stack>
	);
};
export default DetailsTab;
