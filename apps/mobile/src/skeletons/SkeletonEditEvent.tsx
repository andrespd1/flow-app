import { ScrollView, StyleSheet, Dimensions } from 'react-native';
import { SkeletonItem, Stack, Container } from '@src/components';
import { useTheme } from '@src/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const FIELD_WIDTH = SCREEN_WIDTH - 32 - 32;
const SkeletonEditEvent = () => {
	const { theme } = useTheme();

	return (
		<Container>
			<ScrollView
				style={styles.scrollView}
				contentContainerStyle={styles.scrollContentContainer}
				showsVerticalScrollIndicator={false}
			>
				<Stack gap="2xl" style={styles.content}>
					{/* Event Basics Section */}
					<Stack gap="lg">
						<SkeletonItem height={20} width={120} />
						<Stack
							style={{
								...styles.card,
								backgroundColor: theme.colors.editEvent.cardBackround,
							}}
							spacing={{ padding: 'xl' }}
							gap="xl"
						>
							{/* Title Field */}
							<Stack gap="sm">
								<SkeletonItem height={16} width={80} />
								<SkeletonItem height={56} width={FIELD_WIDTH} borderRadius={12} />
							</Stack>

							{/* Type Field */}
							<Stack gap="sm">
								<SkeletonItem height={16} width={100} />
								<SkeletonItem height={56} width={FIELD_WIDTH} borderRadius={12} />
							</Stack>

							{/* Description Field */}
							<Stack gap="sm">
								<SkeletonItem height={16} width={90} />
								<SkeletonItem height={120} width={FIELD_WIDTH} borderRadius={12} />
							</Stack>
						</Stack>
					</Stack>

					{/* When Section */}
					<Stack gap="lg">
						<Stack direction="horizontal" align="center" gap="sm">
							<SkeletonItem height={20} width={20} borderRadius={10} />
							<SkeletonItem height={20} width={60} />
						</Stack>
						<Stack
							style={{
								...styles.card,
								backgroundColor: theme.colors.editEvent.cardBackround,
							}}
							spacing={{ padding: 'xl' }}
							gap="3xl"
						>
							{/* Start Date */}
							<Stack gap="sm">
								<SkeletonItem height={16} width={60} />
								<SkeletonItem height={56} width={FIELD_WIDTH} borderRadius={12} />
							</Stack>

							{/* End Date */}
							<Stack gap="sm">
								<SkeletonItem height={16} width={50} />
								<SkeletonItem height={56} width={FIELD_WIDTH} borderRadius={12} />
							</Stack>
						</Stack>
					</Stack>

					{/* Where Section */}
					<Stack gap="lg">
						<Stack direction="horizontal" align="center" gap="sm">
							<SkeletonItem height={20} width={20} borderRadius={10} />
							<SkeletonItem height={20} width={70} />
						</Stack>
						<Stack
							style={{
								...styles.card,
								backgroundColor: theme.colors.editEvent.cardBackround,
							}}
							spacing={{ padding: 'xl' }}
							gap="xl"
						>
							{/* Location Place */}
							<Stack gap="sm">
								<SkeletonItem height={16} width={70} />
								<SkeletonItem height={56} width={FIELD_WIDTH} borderRadius={12} />
							</Stack>

							{/* Location Details */}
							<Stack gap="sm">
								<SkeletonItem height={16} width={110} />
								<SkeletonItem height={56} width={FIELD_WIDTH} borderRadius={12} />
							</Stack>
						</Stack>
					</Stack>
				</Stack>
			</ScrollView>
		</Container>
	);
};

const styles = StyleSheet.create({
	scrollView: {
		flex: 1,
	},
	scrollContentContainer: {
		paddingBottom: 100,
	},
	content: {
		paddingHorizontal: 16,
		paddingTop: 16,
	},
	card: {
		borderRadius: 12,
	},
	stickyButtonContainer: {
		position: 'absolute',
		bottom: 0,
		left: 0,
		right: 0,
	},
	gradient: {
		height: 40,
	},
	buttonWrapper: {
		paddingHorizontal: 16,
		paddingBottom: 16,
	},
});

export default SkeletonEditEvent;
