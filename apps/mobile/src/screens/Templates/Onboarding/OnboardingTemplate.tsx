import React, { useMemo } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import Button, { IconDirection } from '@src/components/Button';
import { Container, Icon, Stack, Text } from '@src/components/base';
import { useTheme } from '@src/theme';
import { FormattedMessage, MessageDescriptor } from 'react-intl';
import { IconLibrary } from '@src/components/base/Icon';

interface OnboardingActionProps {
	id: number;
	label: MessageDescriptor;
	onPress: () => void;
	disabled?: boolean;
	loading?: boolean;
	icon?: { name: string; library?: IconLibrary; direction?: IconDirection };
}

interface OnboardingIconProps {
	name: string;
}

interface OnboardingTemplateProps {
	// Header configuration
	icon?: OnboardingIconProps;
	title?: MessageDescriptor;
	description?: MessageDescriptor | React.ReactNode;
	descriptionValues?: Record<string, any>;

	// Content area
	children: React.ReactNode;
	expandContent?: boolean;

	// Actions configuration
	primaryAction?: OnboardingActionProps;
	secondaryActions?: OnboardingActionProps[];

	// Container customization
	containerProps?: any;
}

const OnboardingTemplate = ({
	icon,
	title,
	description,
	descriptionValues,
	children,
	expandContent = false,
	primaryAction,
	secondaryActions,
	containerProps,
}: OnboardingTemplateProps) => {
	const { theme } = useTheme();

	// Memoized icon props with defaults
	const iconProps = useMemo(() => {
		if (!icon) return null;
		return {
			name: icon.name,
			size: '4xl' as const,
			circle: {
				size: 60,
				color: theme.colors.primarySelected,
			},
		};
	}, [icon, theme.colors.primarySelected]);

	// Memoized styles for performance
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					paddingHorizontal: theme.spacing['2xl'],
					paddingTop: theme.spacing['3xl'],
				} as ViewStyle,
				headerStack: {
					marginBottom: theme.spacing['2xl'],
					width: '100%',
				} as ViewStyle,
				contentArea: {
					marginBottom: theme.spacing['2xl'],
					width: '100%',
					alignItems: 'center',
					justifyContent: 'center',
					...(expandContent && { flex: 1 }),
				} as ViewStyle,
				actionsContainer: {
					paddingBottom: theme.spacing['2xl'],
				} as ViewStyle,
			}),
		[theme.spacing, expandContent],
	);

	// Render header section
	const renderHeader = () => {
		if (!icon && !title && !description) return null;

		return (
			<Stack gap="xl" style={styles.headerStack}>
				{iconProps && <Icon {...iconProps} />}
				{title && (
					<Text weight="bold" size="6xl">
						<FormattedMessage {...title} />
					</Text>
				)}
				{description && (
					<Text size="xl">
						{typeof description === 'object' && 'id' in description ? (
							<FormattedMessage {...description} values={descriptionValues} />
						) : (
							(description as React.ReactNode)
						)}
					</Text>
				)}
			</Stack>
		);
	};

	// Render actions section
	const renderActions = () => {
		if (!primaryAction && (!secondaryActions || secondaryActions.length === 0)) {
			return null;
		}

		return (
			<Stack align="center" justify="end" gap="xl" style={styles.actionsContainer} flex={!expandContent}>
				{primaryAction && (
					<Button
						disabled={primaryAction.disabled}
						loading={primaryAction.loading}
						onPress={primaryAction.onPress}
						icon={
							primaryAction?.icon
								? { name: primaryAction.icon?.name, library: primaryAction.icon.library }
								: undefined
						}
						iconDirection={primaryAction.icon?.direction}
					>
						<FormattedMessage {...primaryAction.label} />
					</Button>
				)}
				{secondaryActions && secondaryActions.length > 0 && (
					<Stack gap={0}>
						{secondaryActions.map((action, index) => (
							<Button
								key={`secondary-action-${action.id}`}
								variant="secondary"
								disabled={action.disabled}
								loading={action.loading}
								onPress={action.onPress}
								icon={action?.icon ? { name: action.icon?.name, library: action.icon.library } : undefined}
								iconDirection={action.icon?.direction}
							>
								<FormattedMessage {...action.label} />
							</Button>
						))}
					</Stack>
				)}
			</Stack>
		);
	};

	return (
		<Container
			style={[styles.container, containerProps?.style]}
			centerHorizontal
			safeArea
			{...containerProps}
		>
			{renderHeader()}

			<Stack direction="vertical" style={styles.contentArea} gap={0}>
				{children}
			</Stack>

			{renderActions()}
		</Container>
	);
};

export default OnboardingTemplate;
