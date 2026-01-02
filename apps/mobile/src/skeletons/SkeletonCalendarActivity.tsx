import { View, StyleSheet } from 'react-native';
import { Stack, SkeletonItem } from '@src/components/base';
import { useTheme } from '@src/theme';

const SkeletonCalendarActivity = () => {
	const { theme } = useTheme();

	return (
		<View style={[styles.calendar, { backgroundColor: theme.colors.calendarActivity.background }]}>
			{/* Calendar Header */}
			<Stack
				direction="horizontal"
				align="center"
				justify="center"
				gap="sm"
				spacing={{ paddingBottom: 'md' }}
			>
				<SkeletonItem height={20} width={120} borderRadius={6} />
				<SkeletonItem height={20} width={80} borderRadius={6} />
			</Stack>

			{/* Calendar Grid */}
			<View style={styles.gridContainer}>
				{/* Week Days Header */}
				<View style={styles.weekDaysRow}>
					{Array.from({ length: 7 }, (_, index) => (
						<View key={index} style={styles.weekDayCell}>
							<SkeletonItem height={14} width={14} borderRadius={4} />
						</View>
					))}
				</View>

				{/* Days Grid */}
				<SkeletonItem height={200} width={280} borderRadius={8} />
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	calendar: {
		position: 'relative',
		borderRadius: 20,
		paddingVertical: 16,
		paddingHorizontal: 24,
		width: 378,
	},
	gridContainer: {
		width: 280,
		alignSelf: 'center',
	},
	weekDaysRow: {
		flexDirection: 'row',
	},
	weekDayCell: {
		flex: 1,
		alignItems: 'center',
		paddingBottom: 8,
	},
});

export default SkeletonCalendarActivity;
