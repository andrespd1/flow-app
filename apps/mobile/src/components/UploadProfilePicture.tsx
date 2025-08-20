import { Pressable, Image, Alert, StyleSheet } from 'react-native';
import { useState, useCallback, useMemo } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Icon, Text } from './base';
import { useTheme } from '@src/theme';

// Constants outside component to prevent recreation
const CONTAINER_SIZE = 160;
const BADGE_SIZE = 44;
const IMAGE_QUALITY = 0.8;

// Types at the top
interface UploadProfilePictureProps {
	onImageSelected?: (uri: string) => void;
}

const UploadProfilePicture = ({ onImageSelected }: UploadProfilePictureProps) => {
	const { theme } = useTheme();

	// State variables
	const [selectedImage, setSelectedImage] = useState<string | null>(null);

	// Event handlers
	const handleImagePicker = useCallback(async () => {
		try {
			// Request permission to access media library
			const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

			if (status !== 'granted') {
				Alert.alert(
					'Permission needed',
					'Please allow access to your photo library to upload a profile picture.',
				);
				return;
			}

			// Launch image picker
			const result = await ImagePicker.launchImageLibraryAsync({
				mediaTypes: ['images'],
				allowsEditing: true,
				aspect: [1, 1],
				quality: IMAGE_QUALITY,
			});

			if (!result.canceled && result.assets[0]) {
				const imageUri = result.assets[0].uri;
				setSelectedImage(imageUri);
				onImageSelected?.(imageUri);
			}
		} catch (error) {
			Alert.alert('Error', 'Failed to select image. Please try again.');
		}
	}, [onImageSelected]);

	// Styles with memoization
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					height: CONTAINER_SIZE,
					width: CONTAINER_SIZE,
					justifyContent: 'center',
					alignItems: 'center',
					backgroundColor: theme.colors.inputBackground,
					borderRadius: CONTAINER_SIZE / 2,
					borderWidth: 2,
					borderColor: theme.colors.inputBorder,
					position: 'relative',
				},
				containerPressed: {
					backgroundColor: theme.colors.inputBackgroundDarker,
					borderColor: theme.colors.borderFocus,
				},
				image: {
					width: '100%',
					height: '100%',
					borderRadius: CONTAINER_SIZE / 2,
					resizeMode: 'cover',
				},
				badge: {
					position: 'absolute',
					bottom: 0,
					right: 0,
					width: BADGE_SIZE,
					height: BADGE_SIZE,
					borderRadius: BADGE_SIZE / 2,
					alignItems: 'center',
					justifyContent: 'center',
					borderWidth: 2,
					borderColor: theme.colors.inputBorder,
					backgroundColor: theme.colors.inputBackground,
					shadowRadius: 4,
					shadowOpacity: 0.4,
					elevation: 4,
				},
				badgePressed: {
					backgroundColor: theme.colors.inputBackgroundDarker,
					borderColor: theme.colors.borderFocus,
					transform: [{ scale: 0.95 }],
				},
				placeholderText: {
					textDecorationLine: 'underline',
				},
			}),
		[theme],
	);

	return (
		<Pressable
			onPress={handleImagePicker}
			style={({ pressed }) => [styles.container, pressed && !selectedImage && styles.containerPressed]}
			disabled={Boolean(selectedImage)}
		>
			{({ pressed }) =>
				selectedImage ? (
					<>
						<Image source={{ uri: selectedImage }} style={styles.image} />
						<Pressable
							onPress={handleImagePicker}
							style={({ pressed }) => [styles.badge, pressed && styles.badgePressed]}
						>
							<Icon name="camera-outline" size="md" color={theme.colors.textOnPrimary} />
						</Pressable>
					</>
				) : (
					<>
						<Icon
							name="camera-outline"
							size="2xl"
							color={pressed ? theme.colors.textOnPrimary : theme.colors.inputPlaceholder}
						/>
						<Text
							weight="medium"
							style={[
								styles.placeholderText,
								{ color: pressed ? theme.colors.textOnPrimary : theme.colors.inputPlaceholder },
							]}
						>
							Add photo
						</Text>
					</>
				)
			}
		</Pressable>
	);
};

export default UploadProfilePicture;
