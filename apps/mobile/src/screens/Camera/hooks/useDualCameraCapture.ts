import { useState, useRef, useCallback } from 'react';
import { CameraView, CameraType } from 'expo-camera';
import { Alert } from 'react-native';
import { useIntl } from 'react-intl';
import { cameraScreenMessages } from '../cameraScreenMessages';
import { PHOTO_QUALITY } from '../constants';

interface CapturedPhotos {
	backPhoto: string;
	frontPhoto: string;
}

interface UseDualCameraCaptureResult {
	facing: CameraType;
	isCameraReady: boolean;
	isCapturing: boolean;
	capturePhotos: () => Promise<void>;
	toggleCamera: () => void;
	handleCameraReady: () => void;
}

export const useDualCameraCapture = (
	cameraRef: React.RefObject<CameraView | null>,
	onCaptureComplete: (photos: CapturedPhotos) => void,
): UseDualCameraCaptureResult => {
	const intl = useIntl();
	const [facing, setFacing] = useState<CameraType>('back');
	const [isCameraReady, setIsCameraReady] = useState(false);
	const [isCapturing, setIsCapturing] = useState(false);

	// Ref to hold the resolve function for the camera switch
	const cameraSwitchResolver = useRef<(() => void) | null>(null);

	const handleCameraReady = useCallback(() => {
		setIsCameraReady(true);

		// If we are waiting for a switch, resolve it immediately when ready
		if (cameraSwitchResolver.current) {
			cameraSwitchResolver.current();
			cameraSwitchResolver.current = null;
		}
	}, []);

	const toggleCamera = useCallback(() => {
		setIsCameraReady(false); // Reset ready state on manual toggle too
		setFacing((current) => (current === 'back' ? 'front' : 'back'));
	}, []);

	const capturePhotos = useCallback(async () => {
		if (!cameraRef.current || !isCameraReady || isCapturing) {
			return;
		}

		setIsCapturing(true);

		try {
			const isCurrentlyBack = facing === 'back';

			// OPTIMIZATION: skipProcessing makes capture much faster
			const photoOptions = {
				quality: PHOTO_QUALITY,
				skipProcessing: true,
			};

			// 1. Capture first photo
			const firstPhotoData = await cameraRef.current.takePictureAsync(photoOptions);

			if (!firstPhotoData?.uri) {
				throw new Error(`Failed to capture ${isCurrentlyBack ? 'back' : 'front'} photo`);
			}

			// 2. Trigger Switch
			const nextFacing: CameraType = isCurrentlyBack ? 'front' : 'back';
			setIsCameraReady(false);
			setFacing(nextFacing);

			// 3. Wait for Camera Ready (Race Strategy)
			// We wait for the Event OR a Safety Timer.
			// This prevents the "Timeout" error if the event gets swallowed.
			await new Promise<void>((resolve) => {
				let isResolved = false;

				// The Safety Fallback (1.5s)
				const safetyTimer = setTimeout(() => {
					if (!isResolved) {
						console.log('Camera ready event slow/missed, proceeding anyway...');
						isResolved = true;
						cameraSwitchResolver.current = null;
						resolve();
					}
				}, 1500);

				// The Event Listener
				cameraSwitchResolver.current = () => {
					if (!isResolved) {
						isResolved = true;
						clearTimeout(safetyTimer);
						resolve();
					}
				};
			});

			// 4. Stabilization Delay
			// Even after "Ready", the hardware iris needs a moment to adjust exposure
			await new Promise((resolve) => setTimeout(resolve, 500));

			if (!cameraRef.current) {
				throw new Error('Camera ref lost after switching');
			}

			// 5. Capture second photo
			const secondPhotoData = await cameraRef.current.takePictureAsync(photoOptions);

			if (!secondPhotoData?.uri) {
				throw new Error(`Failed to capture ${nextFacing} photo`);
			}

			const photos: CapturedPhotos = isCurrentlyBack
				? {
						backPhoto: firstPhotoData.uri,
						frontPhoto: secondPhotoData.uri,
					}
				: {
						backPhoto: secondPhotoData.uri,
						frontPhoto: firstPhotoData.uri,
					};

			onCaptureComplete(photos);

			// Optional: Reset facing to back after success?
			// setFacing('back');
		} catch (error) {
			console.error('Error capturing dual photos:', error);
			Alert.alert(
				intl.formatMessage(cameraScreenMessages.errorCapturing),
				intl.formatMessage(cameraScreenMessages.errorMessage),
			);
			setFacing('back');
		} finally {
			setIsCapturing(false);
			setIsCameraReady(true); // Ensure UI enables buttons again
			cameraSwitchResolver.current = null;
		}
	}, [cameraRef, isCameraReady, isCapturing, facing, intl, onCaptureComplete]);

	return {
		facing,
		isCameraReady,
		isCapturing,
		capturePhotos,
		toggleCamera,
		handleCameraReady,
	};
};
