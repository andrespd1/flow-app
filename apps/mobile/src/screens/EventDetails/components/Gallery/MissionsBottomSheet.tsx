import { View } from 'react-native';
import { useIntl, defineMessages } from 'react-intl';
import BottomSheet from '@src/components/BottomSheet';

const MissionsBottomSheetMessages = defineMessages({
	title: {
		id: 'missionsBottomSheet.title',
		defaultMessage: "{eventName}'s missions",
	},
});

interface MissionsBottomSheetProps {
	visible: boolean;
	onClose: () => void;
	eventName: string;
}

const MissionsBottomSheet = ({ visible, onClose, eventName }: MissionsBottomSheetProps) => {
	const intl = useIntl();

	return (
		<BottomSheet
			visible={visible}
			onClose={onClose}
			title={intl.formatMessage(MissionsBottomSheetMessages.title, { eventName })}
			minHeight={0.5}
			maxHeight={0.8}
			isScrollable={true}
		>
			<View />
		</BottomSheet>
	);
};

export default MissionsBottomSheet;
