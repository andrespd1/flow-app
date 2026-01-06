import { useCallback, useMemo, useState, useEffect } from 'react';
import { Alert, BackHandler, ImageBackground, StyleSheet } from 'react-native';
import { useNavigation, useRoute, RouteProp, CommonActions } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useIntl } from 'react-intl';
import { BlurView } from 'expo-blur';
import { CameraStackParamList } from '@src/navigation/types';
import { useTheme } from '@src/theme';
import ImageCarousel, { ImageItem } from '@src/components/ImageCarousel';
import Button from '@src/components/Button';
import { photoPreviewMessages } from './photoPreviewMessages';
import { Container, Stack, Text } from '@src/components';
import { photoPromptsService } from '@src/services';

type PhotoPreviewRouteProp = RouteProp<CameraStackParamList, 'PhotoPreview'>;
type PhotoPreviewNavigationProp = StackNavigationProp<CameraStackParamList, 'PhotoPreview'>;

const HEADER_CARD_WIDTH = 300;

const PhotoPreviewScreen = () => {
	const { theme } = useTheme();
	const intl = useIntl();
	const navigation = useNavigation<PhotoPreviewNavigationProp>();
	const route = useRoute<PhotoPreviewRouteProp>();
	const { photos, promptId, promptTitle, eventId } = route.params;
	const [isUploading, setIsUploading] = useState(false);
	const [selectedPov, setSelectedPov] = useState('front');

	// Block back button during upload
	useEffect(() => {
		const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
			if (isUploading) {
				return true; // Prevent back navigation
			}
			return false; // Allow back navigation
		});

		return () => backHandler.remove();
	}, [isUploading]);

	const imageItems: ImageItem[] = useMemo(
		() => [
			{
				front: photos.frontPhoto,
				rear: photos.backPhoto,
			},
		],
		[photos],
	);

	const navigateToEventDetails = useCallback(() => {
		navigation.dispatch(
			CommonActions.reset({
				index: 0,
				routes: [
					{
						name: 'Main',
						params: {
							screen: 'FeedTab',
							params: {
								screen: 'EventDetails',
								params: { eventId, refresh: Date.now() },
							},
						},
					},
				],
			}),
		);
	}, [navigation, eventId]);

	const showSuccessAlert = useCallback(() => {
		Alert.alert(
			intl.formatMessage(photoPreviewMessages.uploadSuccessTitle),
			intl.formatMessage(photoPreviewMessages.uploadSuccessMessage),
			[
				{
					text: intl.formatMessage(photoPreviewMessages.okButton),
					onPress: navigateToEventDetails,
				},
			],
		);
	}, [intl, navigateToEventDetails]);

	const showErrorAlert = useCallback(() => {
		Alert.alert(
			intl.formatMessage(photoPreviewMessages.uploadErrorTitle),
			intl.formatMessage(photoPreviewMessages.uploadErrorMessage),
			[
				{
					text: intl.formatMessage(photoPreviewMessages.okButton),
				},
			],
		);
	}, [intl]);

	const handleAccept = useCallback(async () => {
		setIsUploading(true);

		try {
			const response = await photoPromptsService.uploadPhotos(promptId, photos.backPhoto, photos.frontPhoto);

			if (response.success && response.eventPhoto) {
				showSuccessAlert();
			} else {
				throw new Error(response.error || 'Upload failed');
			}
		} catch (error) {
			console.error('Photo upload error:', error);
			showErrorAlert();
		} finally {
			setIsUploading(false);
		}
	}, [photos, promptId, showSuccessAlert, showErrorAlert]);

	const handleDecline = useCallback(() => {
		navigation.goBack();
	}, [navigation]);

	return (
		<Container>
			<ImageBackground
				source={{ uri: selectedPov === 'front' ? photos.frontPhoto : photos.backPhoto }}
				style={styles.backgroundImage}
				resizeMode="cover"
			>
				<BlurView intensity={50} style={styles.blurView}>
					<Stack align="center" justify="center" style={styles.content}>
						<Stack
							align="center"
							justify="center"
							gap="xs"
							spacing={{ paddingHorizontal: 'lg', paddingVertical: 'xl', marginVertical: 'sm' }}
							style={{
								backgroundColor: theme.colors.photoPreview.headerCardBg,
								borderRadius: 12,
								width: HEADER_CARD_WIDTH,
							}}
						>
							<Stack direction="horizontal" justify="center" align="center" gap="xs">
								<Text weight="medium" align="center">
									{intl.formatMessage(photoPreviewMessages.missionCompleteTitle)}
								</Text>
							</Stack>
							<Text size="base" style={{ color: theme.colors.textSecondary }} align="center">
								{promptTitle}
							</Text>
						</Stack>

						<ImageCarousel images={imageItems} showPagination={false} onPovChange={setSelectedPov} />

						<Stack direction="horizontal" spacing={{ paddingHorizontal: 'lg', paddingVertical: 'xl' }}>
							<Button
								variant="secondary"
								onPress={handleDecline}
								disabled={isUploading}
								style={{ flexShrink: 1 }}
								icon={{ name: 'reload' }}
							>
								{intl.formatMessage(photoPreviewMessages.declineButton)}
							</Button>
							<Button
								variant="primary"
								onPress={handleAccept}
								loading={isUploading}
								disabled={isUploading}
								style={{ flexShrink: 1 }}
								icon={{ name: 'upload', library: 'material' }}
							>
								{intl.formatMessage(photoPreviewMessages.acceptButton)}
							</Button>
						</Stack>
					</Stack>
				</BlurView>
			</ImageBackground>
		</Container>
	);
};

const styles = StyleSheet.create({
	backgroundImage: {
		flex: 1,
	},
	blurView: {
		flex: 1,
	},
	content: {
		flex: 1,
	},
});

export default PhotoPreviewScreen;
