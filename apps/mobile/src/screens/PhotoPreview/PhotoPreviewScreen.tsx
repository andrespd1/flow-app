import { useCallback, useMemo, useState, useEffect } from 'react';
import { BackHandler, ImageBackground, StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useIntl } from 'react-intl';
import { BlurView } from 'expo-blur';
import NetInfo from '@react-native-community/netinfo';
import { UploadPhotoResponse } from '@flow/shared/responses';
import { CameraStackParamList } from '@src/navigation/types';
import { useTheme } from '@src/theme';
import { useNotification } from '@src/hooks/useNotification';
import ImageCarousel, { ImageItem } from '@src/components/ImageCarousel';
import Button from '@src/components/Button';
import { photoPreviewMessages } from './photoPreviewMessages';
import { Container, Stack, Text } from '@src/components';
import { apiService, analyticsService } from '@src/services';
import { photoUploadQueue, optimisticMissionService } from '@src/services/queues';
import { File, Directory, Paths } from 'expo-file-system';
import * as Crypto from 'expo-crypto';

type PhotoPreviewRouteProp = RouteProp<CameraStackParamList, 'PhotoPreview'>;
type PhotoPreviewNavigationProp = StackNavigationProp<CameraStackParamList, 'PhotoPreview'>;

const HEADER_CARD_WIDTH = 300;

const PhotoPreviewScreen = () => {
	const { theme } = useTheme();
	const intl = useIntl();
	const navigation = useNavigation<PhotoPreviewNavigationProp>();
	const route = useRoute<PhotoPreviewRouteProp>();
	const { eventId, eventDetails, photos, promptId, promptTitle } = route.params;
	const [isUploading, setIsUploading] = useState(false);
	const [selectedPov, setSelectedPov] = useState('front');
	const { showSnackbar } = useNotification();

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
		const parentNav = navigation.getParent();
		if (parentNav && eventId) {
			parentNav.navigate(
				'Main',
				{
					screen: 'FeedTab',
					params: {
						screen: 'EventDetails',
						params: {
							eventId: eventId,
							refresh: Date.now(),
							initialEventDetails: eventDetails,
						},
					},
				},
				{ pop: true },
			);
		}
	}, [navigation, eventId, eventDetails]);

	const handleAccept = useCallback(async () => {
		setIsUploading(true);
		const uploadStartTime = Date.now();

		analyticsService.track('photo_accepted', {
			event_id: eventId,
			photo_prompt_id: promptId,
			is_online: true,
		});

		try {
			// Check network state first
			const networkState = await NetInfo.fetch();
			const isOnline = networkState.isConnected && networkState.isInternetReachable;

			if (isOnline) {
				// Direct upload when online
				const result = await apiService.uploadPhotos<UploadPhotoResponse>(
					promptId,
					photos.backPhoto,
					photos.frontPhoto,
				);

				if (result.success && result.eventPhoto) {
					const uploadTime = Date.now() - uploadStartTime;

					analyticsService.track('photo_upload_succeeded', {
						event_id: eventId,
						photo_prompt_id: promptId,
						upload_time_ms: uploadTime,
						was_queued: false,
						retry_count: 0,
					});

					showSnackbar(intl.formatMessage(photoPreviewMessages.uploadSuccessMessage), {
						type: 'success',
						duration: 3000,
					});
					setTimeout(() => {
						navigateToEventDetails();
					}, 500);
				} else {
					throw new Error(result.error || 'Upload failed');
				}
			} else {
				if (!eventId) {
					throw new Error('Missing eventId');
				}

				// Offline - copy files to permanent storage and queue for later
				const uploadDir = new Directory(Paths.document, 'pending_uploads');
				if (!uploadDir.exists) {
					uploadDir.create();
				}

				const queueId = Crypto.randomUUID();
				const backSourceFile = new File(photos.backPhoto);
				const frontSourceFile = new File(photos.frontPhoto);

				const backImageFile = new File(uploadDir, `${queueId}_back.jpg`);
				const frontImageFile = new File(uploadDir, `${queueId}_front.jpg`);

				backSourceFile.copy(backImageFile);
				frontSourceFile.copy(frontImageFile);

				// Add to queue
				const result = await photoUploadQueue.enqueue({
					type: 'PHOTO_UPLOAD',
					payload: {
						promptId,
						promptTitle,
						eventId: eventId,
						backImagePath: backImageFile.uri,
						frontImagePath: frontImageFile.uri,
					},
					maxAttempts: 3,
				});

				if (result.success) {
					analyticsService.track('photo_upload_queued', {
						event_id: eventId,
						photo_prompt_id: promptId,
						queue_size: 1,
					});

					// Mark mission as optimistically complete
					await optimisticMissionService.addPendingMission(promptId);

					showSnackbar(intl.formatMessage(photoPreviewMessages.uploadQueuedMessage), {
						type: 'info',
						duration: 3000,
					});
					setTimeout(() => {
						navigateToEventDetails();
					}, 1500);
				} else {
					throw new Error(result.error || 'Failed to queue upload');
				}
			}
		} catch (error) {
			console.error('Photo upload error:', error);

			analyticsService.track('photo_upload_failed', {
				event_id: eventId,
				photo_prompt_id: promptId,
				error_type: error instanceof Error ? error.message : 'unknown_error',
				retry_count: 0,
				was_queued: false,
			});

			Alert.alert(
				intl.formatMessage(photoPreviewMessages.uploadErrorTitle),
				intl.formatMessage(photoPreviewMessages.uploadErrorMessage),
				[
					{
						text: intl.formatMessage(photoPreviewMessages.okButton),
					},
				],
			);
		} finally {
			setIsUploading(false);
		}
	}, [photos, promptId, promptTitle, eventId, intl, showSnackbar, navigateToEventDetails]);

	const handleDecline = useCallback(() => {
		analyticsService.track('photo_declined', {
			event_id: eventId,
			photo_prompt_id: promptId,
		});

		navigation.goBack();
	}, [navigation, eventId, promptId]);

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
