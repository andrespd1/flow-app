import { StyleSheet, Pressable } from 'react-native';
import { Stack } from './base';
import { Text } from './base/Text';
import { Icon } from './base/Icon';
import { useTheme } from '@src/theme';
import { defineMessages, useIntl } from 'react-intl';

// Messages
const SCOPE = 'flow.components.LocationPill';
const messages = defineMessages({
	noLocationSelected: {
		id: `${SCOPE}.noLocationSelected`,
		defaultMessage: 'No location selected',
	},
});

interface LocationPillProps {
	locationName?: string;
	onClear?: () => void;
}

const LocationPill = ({ locationName, onClear }: LocationPillProps) => {
	const { theme } = useTheme();
	const intl = useIntl();
	const hasLocation = Boolean(locationName);

	const styles = StyleSheet.create({
		container: {
			backgroundColor: hasLocation
				? theme.colors.locationPill.selectedBackground
				: theme.colors.locationPill.emptyBackground,
			borderRadius: 35,
			paddingVertical: theme.spacing.sm,
			paddingHorizontal: theme.spacing.lg,
			flexDirection: 'row',
			alignItems: 'center',
			gap: theme.spacing.sm,
			borderWidth: 1,
			borderColor: hasLocation
				? theme.colors.locationPill.selectedBorder
				: theme.colors.locationPill.emptyBorder,
			borderStyle: hasLocation ? 'solid' : 'dashed',
		},
		textContainer: {
			flex: 1,
		},
		clearButton: {
			padding: theme.spacing.xs,
		},
	});

	return (
		<Stack direction="horizontal" align="center" gap="sm" style={styles.container}>
			<Icon
				name={hasLocation ? 'location' : 'location-outline'}
				size={20}
				color={hasLocation ? theme.colors.locationPill.selectedIcon : theme.colors.locationPill.emptyIcon}
			/>
			<Stack style={styles.textContainer} gap={0}>
				<Text
					size="md"
					weight={hasLocation ? 'medium' : 'regular'}
					numberOfLines={1}
					style={{
						color: hasLocation
							? theme.colors.locationPill.selectedText
							: theme.colors.locationPill.emptyText,
					}}
				>
					{locationName || intl.formatMessage(messages.noLocationSelected)}
				</Text>
			</Stack>
			<Pressable
				onPress={hasLocation && onClear ? onClear : undefined}
				style={styles.clearButton}
				hitSlop={8}
				disabled={!hasLocation || !onClear}
			>
				<Icon
					name="close-circle-outline"
					size={20}
					color={theme.colors.locationPill.clearButtonIcon}
					style={{ opacity: hasLocation && onClear ? 1 : 0 }}
				/>
			</Pressable>
		</Stack>
	);
};

export default LocationPill;
export type { LocationPillProps };
