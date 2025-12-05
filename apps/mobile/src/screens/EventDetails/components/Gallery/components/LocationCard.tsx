import { StyleSheet } from 'react-native';
import { Stack, Text, Icon } from '@src/components';
import { useTheme } from '@src/theme';

interface LocationCardProps {
	locationName: string;
}

const LocationCard = ({ locationName }: LocationCardProps) => {
	const { theme } = useTheme();

	const styles = StyleSheet.create({
		cardContainer: {
			backgroundColor: theme.colors.galleryTab.itemBackground,
			borderRadius: 12,
			borderWidth: 1,
			borderColor: theme.colors.galleryTab.itemBorder,
		},
	});

	return (
		<Stack
			direction="horizontal"
			spacing={{ padding: 'xl' }}
			style={styles.cardContainer}
			align="center"
			justify="center"
			gap={'xs'}
		>
			<Icon name="pin-outline" color={theme.colors.galleryTab.secondary} />
			<Text style={{ color: theme.colors.galleryTab.secondary }} numberOfLines={1}>
				{locationName}
			</Text>
		</Stack>
	);
};

export default LocationCard;
