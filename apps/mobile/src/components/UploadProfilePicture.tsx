import { Pressable, Image, Alert, StyleSheet } from 'react-native';
import { useState, useCallback, useMemo } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Icon } from './base';
import { useTheme } from '@src/theme';
import { defineMessages, useIntl } from 'react-intl';

const SCOPE = 'flow.components.UploadProfilePicture';
export const messages = defineMessages({
	permissionTitle: {
		id: `${SCOPE}.permissionTitle`,
		defaultMessage: 'Permission needed',
	},
	permissionMessage: {
		id: `${SCOPE}.permissionMessage`,
		defaultMessage: 'Please allow access to your photo library to upload a profile picture.',
	},
	errorTitle: {
		id: `${SCOPE}.errorTitle`,
		defaultMessage: 'Error',
	},
	errorMessage: {
		id: `${SCOPE}.errorMessage`,
		defaultMessage: 'Failed to select image. Please try again.',
	},
});

// Constants outside component to prevent recreation
const DEFAULT_CONTAINER_SIZE = 160;
const IMAGE_QUALITY = 0.8;

// Types at the top
interface UploadProfilePictureProps {
	onImageSelected?: (uri: string) => void;
	initialImageUrl?: string | null;
	size?: number;
}

const UploadProfilePicture = ({
	onImageSelected,
	initialImageUrl,
	size = DEFAULT_CONTAINER_SIZE,
}: UploadProfilePictureProps) => {
	const { theme } = useTheme();
	const intl = useIntl();

	// State variables
	const [selectedImage, setSelectedImage] = useState<string | null>(initialImageUrl || null);

	// Calculate badge size relative to container
	const badgeSize = size * 0.275; // Proportional to container size
	const badgeIconSize = Math.round(badgeSize * 0.55); // Icon should be about 55% of badge size

	// Event handlers
	const handleImagePicker = useCallback(async () => {
		try {
			// Request permission to access media library
			const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

			if (status !== 'granted') {
				Alert.alert(
					intl.formatMessage(messages.permissionTitle),
					intl.formatMessage(messages.permissionMessage),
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
			Alert.alert(intl.formatMessage(messages.errorTitle), intl.formatMessage(messages.errorMessage));
		}
	}, [onImageSelected, intl]);

	// Styles with memoization
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					height: size,
					width: size,
					justifyContent: 'center',
					alignItems: 'center',
					backgroundColor: theme.colors.inputBackground,
					borderRadius: size / 2,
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
					borderRadius: size / 2,
					resizeMode: 'cover',
				},
				badge: {
					position: 'absolute',
					bottom: 0,
					right: 0,
					width: badgeSize,
					height: badgeSize,
					borderRadius: badgeSize / 2,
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
			}),
		[theme, size, badgeSize],
	);

	return (
		<Pressable
			onPress={handleImagePicker}
			style={({ pressed }) => [styles.container, pressed && !selectedImage && styles.containerPressed]}
		>
			{({ pressed }) =>
				selectedImage ? (
					<>
						<Image source={{ uri: selectedImage }} style={styles.image} />
						<Pressable
							onPress={handleImagePicker}
							style={({ pressed }) => [styles.badge, pressed && styles.badgePressed]}
						>
							<Icon name="camera-outline" size={badgeIconSize} color={theme.colors.textOnPrimary} />
						</Pressable>
					</>
				) : (
					<>
						<Icon
							name="person-outline"
							size="2xl"
							color={pressed ? theme.colors.textOnPrimary : theme.colors.inputPlaceholder}
						/>
						<Pressable
							onPress={handleImagePicker}
							style={({ pressed }) => [styles.badge, pressed && styles.badgePressed]}
						>
							<Icon name="camera-outline" size={badgeIconSize} color={theme.colors.textOnPrimary} />
						</Pressable>
					</>
				)
			}
		</Pressable>
	);
};

export default UploadProfilePicture;
