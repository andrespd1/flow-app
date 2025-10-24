import { BottomSheet, Button, Icon, Stack, Text, TextArea, LocationPill } from '@src/components';
import Search from '@src/components/Search';
import {
	getPlaceAutocomplete,
	getPlaceDetails,
	type LocationSuggestion,
} from '@src/services/locationService';
import type { LocationAutocompleteRequestBody } from '@flow/shared/requests';
import { useCallback, useEffect, useState } from 'react';
import { useTheme } from '@src/theme';
import * as Location from 'expo-location';
import { Platform, Linking, View, Keyboard, ScrollView } from 'react-native';
import { FormattedMessage, useIntl } from 'react-intl';
import * as Localization from 'expo-localization';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { DARK_MAP_STYLE } from '@src/constants';
import { Controller, useFormContext } from 'react-hook-form';

import messages from '../createEventScreenMessages';

const EventLocationStep = () => {
	const [canAskAgain, setCanAskAgain] = useState<boolean>(true);
	const [location, setLocation] = useState<Location.LocationObject | null>(null);
	const [showModal, setShowModal] = useState<boolean>(false);
	const [isKeyboardVisible, setIsKeyboardVisible] = useState<boolean>(false);
	const [isTextAreaFocused, setIsTextAreaFocused] = useState<boolean>(false);

	const languageCode = Localization.getLocales()[0].languageCode;
	const regionCode = Localization.getLocales()[0].regionCode;

	const { theme } = useTheme();
	const intl = useIntl();

	// Form hooks
	const { control, setValue, watch, register } = useFormContext();
	const { locationPlace } = watch();

	useEffect(() => {
		register('locationPlace');
	}, [register]);

	// Validation function for location
	const validateLocation = useCallback(
		(value: any) => {
			if (!value?.id || !value?.displayName) {
				return intl.formatMessage(messages.eventLocationStep.locationRequired);
			}
			return undefined;
		},
		[intl],
	);

	// Calculate map region based on selected place or user location
	const mapRegion = {
		latitude: locationPlace?.latitude ?? location?.coords.latitude ?? 0,
		longitude: locationPlace?.longitude ?? location?.coords.longitude ?? 0,
		latitudeDelta: 0.01,
		longitudeDelta: 0.01,
	};

	const handleLocationSelect = async (
		location: LocationSuggestion,
		onLocationPlaceChange: (place: any) => void,
	) => {
		// Only fetch details if we have a placeId
		if (!location.placeId) {
			onLocationPlaceChange(null);
			return;
		}

		const placeDetails = await getPlaceDetails(location.placeId);

		if (placeDetails.success && placeDetails.id) {
			// Store the full LocationPlace object
			const locationPlace = {
				id: placeDetails.id,
				displayName: placeDetails.displayName,
				formattedAddress: placeDetails.formattedAddress,
				shortFormattedAddress: placeDetails.shortFormattedAddress,
				latitude: placeDetails.latitude,
				longitude: placeDetails.longitude,
				city: placeDetails.city,
				state: placeDetails.state,
				country: placeDetails.country,
				countryCode: placeDetails.countryCode,
				neighborhood: placeDetails.neighborhood,
				placeTypes: placeDetails.placeTypes,
				primaryType: placeDetails.primaryType,
				fetchedAtUtc: new Date().toISOString(),
				updatedAtUtc: new Date().toISOString(),
			};
			onLocationPlaceChange(locationPlace);
		} else {
			// If API call fails, clear the location data
			onLocationPlaceChange(null);
		}
	};

	useEffect(() => {
		async function checkLocationPermission() {
			const { status, canAskAgain } = await Location.getForegroundPermissionsAsync();

			setCanAskAgain(canAskAgain);

			if (status === 'granted') {
				const location = await Location.getCurrentPositionAsync({});
				setLocation(location);
			} else {
				setShowModal(true);
			}
		}

		checkLocationPermission();
	}, []);

	useEffect(() => {
		const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
			setIsKeyboardVisible(true);
		});
		const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
			setIsKeyboardVisible(false);
		});

		return () => {
			keyboardDidShowListener.remove();
			keyboardDidHideListener.remove();
		};
	}, []);

	const renderLocationItem = (item: LocationSuggestion) => {
		return (
			<Stack direction="horizontal" align="center" gap="md">
				<Icon name="location-outline" size={20} />
				<Stack gap={0} justify="center" flex={1}>
					<Text size="md">{item.name}</Text>
					{item.details && (
						<Text size="sm" style={{ color: theme.colors.textPlaceholder }}>
							{item.details}
						</Text>
					)}
				</Stack>
			</Stack>
		);
	};

	// Create adapter function for Search component
	const searchLocation = useCallback(
		async (query: string, signal: AbortSignal) => {
			const requestData: LocationAutocompleteRequestBody = {
				input: query,
				latitude: location?.coords.latitude,
				longitude: location?.coords.longitude,
				languageCode: languageCode ?? 'en',
				regionCode: regionCode ?? undefined,
			};

			try {
				const response = await getPlaceAutocomplete(requestData, signal);
				return {
					success: response.success,
					data: response.suggestions,
					error: response.error,
				};
			} catch (error: any) {
				return {
					success: false,
					error: error.message || 'Search failed',
				};
			}
		},
		[location?.coords.latitude, location?.coords.longitude, languageCode, regionCode],
	);

	const handleEnableLocation = async () => {
		if (Platform.OS === 'ios' && !canAskAgain) {
			await Linking.openSettings();
		} else {
			// Request permission
			const { status, canAskAgain: newCanAskAgain } = await Location.requestForegroundPermissionsAsync();
			setCanAskAgain(newCanAskAgain);

			if (status === 'granted') {
				const location = await Location.getCurrentPositionAsync({});
				setLocation(location);

				setShowModal(false);
			}
		}
	};
	return (
		<>
			<BottomSheet
				visible={showModal}
				onClose={() => {
					setShowModal(false);
				}}
				isExpandable={false}
				icon={{ name: 'navigate' }}
				title={intl.formatMessage(messages.eventLocationStep.permissionModalTitle)}
				description={intl.formatMessage(messages.eventLocationStep.permissionModalDescription)}
			>
				<Stack spacing={{ paddingTop: 'xl' }} align="center">
					<Button onPress={handleEnableLocation}>
						{Platform.OS === 'ios' && !canAskAgain
							? intl.formatMessage(messages.eventLocationStep.openSettings)
							: intl.formatMessage(messages.eventLocationStep.enableLocation)}
					</Button>
					<Button
						variant="outline"
						onPress={() => {
							setShowModal(false);
						}}
					>
						{intl.formatMessage(messages.eventLocationStep.enterManually)}
					</Button>
				</Stack>
			</BottomSheet>
			<ScrollView showsVerticalScrollIndicator={false}>
				<Text size="3xl" style={{ color: theme.colors.textOnBackground, marginBottom: 24 }} weight="semibold">
					<FormattedMessage {...messages.eventLocationStep.description} />
				</Text>
				<Stack gap={'3xl'}>
					<Controller
						control={control}
						name="locationPlace"
						rules={{ validate: validateLocation }}
						render={({ field, fieldState: { error } }) => (
							<Search<LocationSuggestion>
								placeholder={intl.formatMessage(messages.eventLocationStep.searchPlaceholder)}
								onSearch={searchLocation}
								onSelect={(location) => handleLocationSelect(location, field.onChange)}
								renderItem={renderLocationItem}
								getItemKey={(item) => item.placeId || `${item.type}-${item.name}`}
								getDisplayText={(item) => item.name}
								maxVisibleResults={5}
								minQueryLength={2}
								debounceMs={300}
								persistResultsOnBlur={true}
								clearOnFocus={false}
								error={error?.message}
							/>
						)}
					/>

					<Stack gap={'lg'}>
						<Controller
							control={control}
							name="locationPlace"
							render={({ field }) => (
								<LocationPill
									locationName={field.value?.displayName}
									onClear={() => {
										field.onChange(null);
									}}
								/>
							)}
						/>
						<View
							style={{
								borderRadius: 12,
								overflow: 'hidden',
								width: '100%',
								height: 200,
								display: isKeyboardVisible && isTextAreaFocused ? 'none' : 'flex',
							}}
						>
							<MapView
								provider={PROVIDER_GOOGLE}
								style={{ width: '100%', height: '100%' }}
								customMapStyle={DARK_MAP_STYLE}
								scrollEnabled={false}
								pitchEnabled={false}
								rotateEnabled={false}
								initialRegion={mapRegion}
								region={mapRegion}
							>
								{locationPlace?.latitude && locationPlace.longitude && (
									<Marker
										coordinate={{
											latitude: locationPlace.latitude,
											longitude: locationPlace.longitude,
										}}
										title={locationPlace.displayName}
										pinColor={theme.colors.primary}
									/>
								)}
							</MapView>
						</View>
						<Controller
							control={control}
							name="locationDetails"
							render={({ field: { onChange, value } }) => (
								<TextArea
									label="Additional details (optional)"
									placeholder="Ring doorbell twice, park around back..."
									value={value}
									onChangeText={onChange}
									onFocus={() => setIsTextAreaFocused(true)}
									onBlur={() => setIsTextAreaFocused(false)}
									showDoneButton={true}
								/>
							)}
						/>
					</Stack>
				</Stack>
			</ScrollView>
		</>
	);
};
export default EventLocationStep;
