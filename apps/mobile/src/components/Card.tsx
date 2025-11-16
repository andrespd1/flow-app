import { StyleSheet, ViewStyle } from 'react-native';
import { Icon, Stack, Text } from './base';
import { IconLibrary } from './base/Icon';
import { useTheme, type Spacing } from '@src/theme';
import { useMemo } from 'react';

interface SpacingProps {
	padding?: Spacing;
	paddingVertical?: Spacing;
	paddingHorizontal?: Spacing;
	paddingTop?: Spacing;
	paddingBottom?: Spacing;
	paddingLeft?: Spacing;
	paddingRight?: Spacing;
	margin?: Spacing;
	marginVertical?: Spacing;
	marginHorizontal?: Spacing;
	marginTop?: Spacing;
	marginBottom?: Spacing;
	marginLeft?: Spacing;
	marginRight?: Spacing;
}

interface CardProps {
	// Icon configuration (required)
	icon: {
		name: string;
		library?: IconLibrary;
	};

	// Card content
	title?: string | React.ReactNode;
	children?: React.ReactNode;

	// Spacing override (optional)
	spacing?: SpacingProps;

	// Style override (optional)
	style?: ViewStyle;
}

const Card = ({ icon, title, children, spacing, style }: CardProps) => {
	const { theme } = useTheme();

	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					width: '100%',
					backgroundColor: theme.colors.card.background,
					borderRadius: 12,
					borderWidth: 1,
					borderColor: theme.colors.card.border,
				},
			}),
		[theme.colors.card],
	);

	// Default spacing if not provided
	const defaultSpacing = {
		paddingVertical: 'xl' as const,
		paddingHorizontal: 'lg' as const,
	};

	return (
		<Stack
			spacing={spacing ?? defaultSpacing}
			style={style ? { ...styles.container, ...style } : styles.container}
			justify="center"
			align="center"
		>
			<Stack direction="horizontal" align="center" justify="center" gap="sm">
				<Icon name={icon.name} library={icon.library} />
				{title && (
					<Text size="2xl" weight="semibold">
						{title}
					</Text>
				)}
			</Stack>
			{children}
		</Stack>
	);
};

export default Card;
