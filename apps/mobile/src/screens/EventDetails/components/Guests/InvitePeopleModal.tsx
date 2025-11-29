import { Button, Stack, Text } from '@src/components';
import Search from '@src/components/Search';
import BottomSheet from '@src/components/BottomSheet';
import { useTheme } from '@src/theme';
import { useState, useEffect, useCallback } from 'react';
import { FlatList, View, Alert, Image, Dimensions } from 'react-native';
import * as Contacts from 'expo-contacts';
import InviteGuestItem from './InviteGuestItem';
import { usersService } from '@src/services';
import { DEFAULT_PROFILE_PICTURE_URL } from '@src/constants/defaults';

interface SelectedGuest {
	id: string;
	name: string;
	username?: string;
	phoneNumber?: string;
	phoneDigits?: string;
	countryCode?: string;
	profilePhotoUrl: string | null;
	isFromContacts: boolean;
}

interface SearchResult {
	id: string;
	name: string;
	phoneNumber?: string;
	phoneDigits?: string;
	countryCode?: string;
	username?: string;
	profilePhotoUrl: string | null;
	source: 'contact' | 'api';
}

interface InvitePeopleModalProps {
	visible: boolean;
	onClose: () => void;
	onInvite: (selectedGuests: SelectedGuest[]) => void;
	loading?: boolean;
}

const InvitePeopleModal = ({ visible, onClose, onInvite, loading = false }: InvitePeopleModalProps) => {
	const { theme } = useTheme();
	const [selectedGuests, setSelectedGuests] = useState<SelectedGuest[]>([]);
	const [contactsPermission, setContactsPermission] = useState<'granted' | 'denied' | 'undetermined'>(
		'undetermined',
	);
	const [deviceContacts, setDeviceContacts] = useState<Contacts.Contact[]>([]);
	const contactsPermissionGranted = contactsPermission !== 'granted';
	const height = Dimensions.get('window').height;

	// Check contact permission on mount
	useEffect(() => {
		const checkPermission = async () => {
			const { status } = await Contacts.getPermissionsAsync();
			setContactsPermission(status);

			if (status === 'granted') {
				await loadContacts();
			}
		};
		if (visible) {
			checkPermission();
		}
	}, [visible]);

	const loadContacts = async () => {
		try {
			const { data } = await Contacts.getContactsAsync({
				fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Name, Contacts.Fields.Image],
			});
			setDeviceContacts(data);
		} catch (error) {
			console.error('Error loading contacts:', error);
		}
	};

	const handleEnableContacts = async () => {
		try {
			const { status } = await Contacts.requestPermissionsAsync();
			setContactsPermission(status);

			if (status === 'granted') {
				await loadContacts();
			} else {
				Alert.alert(
					'Permission Denied',
					'You can enable contacts access in your device settings to find friends faster.',
					[{ text: 'OK' }],
				);
			}
		} catch (error) {
			console.error('Error requesting contacts permission:', error);
		}
	};

	const searchLocalContacts = useCallback(
		(query: string): SearchResult[] => {
			if (!deviceContacts.length) return [];

			const lowerQuery = query.toLowerCase();
			return deviceContacts
				.filter((contact) => {
					const nameMatch = contact.name?.toLowerCase().includes(lowerQuery);
					const phoneMatch = contact.phoneNumbers?.some((phone: Contacts.PhoneNumber) =>
						phone.digits?.toLowerCase().includes(lowerQuery),
					);
					return nameMatch || phoneMatch;
				})
				.slice(0, 10)
				.map((contact, index) => ({
					id: `contact-${index}-${contact.name}`,
					name: contact.name || 'Unknown',
					phoneNumber: contact.phoneNumbers?.[0]?.number || '',
					phoneDigits: contact.phoneNumbers?.[0]?.digits,
					countryCode: contact.phoneNumbers?.[0]?.countryCode,
					profilePhotoUrl: contact.image?.uri || null,
					source: 'contact' as const,
				}));
		},
		[deviceContacts],
	);

	const searchFlowUsers = async (query: string, signal: AbortSignal): Promise<SearchResult[]> => {
		try {
			// Exclude already selected Flow users (not contacts)
			const excludeUserIds = selectedGuests
				.filter((guest) => !guest.id.startsWith('contact-'))
				.map((guest) => guest.id);

			const response = await usersService.searchUsers(query, {
				signal,
				excludeUserIds,
			});

			if (!response.success || !response.users) {
				return [];
			}

			return response.users.map(
				(user: { id: string; name: string; username: string; profilePhotoUrl: string | null }) => ({
					id: user.id,
					name: user.name,
					username: user.username,
					profilePhotoUrl: user.profilePhotoUrl,
					source: 'api' as const,
				}),
			);
		} catch (error: any) {
			if (error.name !== 'AbortError') {
				console.error('Error searching Flow users:', error);
			}
			return [];
		}
	};

	const handleSearch = async (
		query: string,
		signal: AbortSignal,
	): Promise<{ success: boolean; data?: SearchResult[]; error?: string }> => {
		try {
			const results: SearchResult[] = [];

			// Search contacts if permission granted
			if (contactsPermission === 'granted') {
				const contactResults = searchLocalContacts(query);
				results.push(...contactResults);
			}

			// Search Flow API users
			const apiResults = await searchFlowUsers(query, signal);
			results.push(...apiResults);

			return { success: true, data: results };
		} catch (error: any) {
			if (error.name === 'AbortError') {
				return { success: false, data: [] };
			}
			return { success: false, error: 'Search failed' };
		}
	};

	const handleSelectResult = (result: SearchResult) => {
		// Check if already selected
		if (selectedGuests.some((guest) => guest.id === result.id)) {
			return;
		}

		const isFromContacts = result.source === 'contact';

		const newGuest: SelectedGuest = {
			id: result.id,
			name: result.name,
			profilePhotoUrl: result.profilePhotoUrl,
			isFromContacts,
			...(isFromContacts
				? {
						phoneNumber: result.phoneNumber,
						phoneDigits: result.phoneDigits,
						countryCode: result.countryCode,
					}
				: { username: result?.username }),
		};

		setSelectedGuests((prev) => [...prev, newGuest]);
	};

	const handleRemoveGuest = (id: string) => {
		setSelectedGuests((prev) => prev.filter((guest) => guest.id !== id));
	};

	const handleInvite = () => {
		onInvite(selectedGuests);
		setSelectedGuests([]);
		onClose();
	};

	const renderSearchResult = (result: SearchResult) => {
		return (
			<Stack direction="horizontal" align="center" gap="md">
				<Image
					source={{ uri: result.profilePhotoUrl || DEFAULT_PROFILE_PICTURE_URL }}
					style={{ height: 32, width: 32, borderRadius: 16, backgroundColor: theme.colors.surfaceVariant }}
				/>
				<Stack gap={0} flex>
					<Stack direction="horizontal" align="center" gap="sm">
						<Text weight="semibold" size="lg" numberOfLines={1} style={{ flexShrink: 1 }}>
							{result.name}
						</Text>
						{result.source === 'contact' && (
							<View
								style={{
									paddingHorizontal: 6,
									paddingVertical: 2,
									backgroundColor: theme.colors.invitePeopleModal.contactBadgeBg,
									borderRadius: 12,
								}}
							>
								<Text
									size="xs"
									weight="semibold"
									style={{ color: theme.colors.invitePeopleModal.contactBadgeText }}
								>
									FROM YOUR CONTACTS
								</Text>
							</View>
						)}
					</Stack>

					<Text size="sm" style={{ color: theme.colors.textSecondary }}>
						{result.phoneNumber || `@${result.username}` || 'No details'}
					</Text>
				</Stack>
			</Stack>
		);
	};

	return (
		<BottomSheet
			visible={visible}
			onClose={onClose}
			title="Invite People"
			isScrollable={true}
			minHeight={0.6}
			maxHeight={0.9}
		>
			<Stack gap="lg" style={{ minHeight: height * 0.5 }}>
				{/* Search Component */}
				<View style={{ marginBottom: contactsPermissionGranted ? 0 : 24 }}>
					<Search
						placeholder="Search by name or phone..."
						onSearch={handleSearch}
						onSelect={handleSelectResult}
						renderItem={renderSearchResult}
						getItemKey={(item) => item.id}
						getDisplayText={(item) => item.name}
						debounceMs={300}
						minQueryLength={2}
						maxVisibleResults={5}
						emptyStateMessage="No users found"
					/>
				</View>

				{/* Contact Permission Banner */}
				{contactsPermissionGranted && (
					<Stack
						spacing={{ padding: 'lg' }}
						style={{
							backgroundColor: theme.colors.surfaceVariant,
							borderRadius: 12,
							borderWidth: 1,
							borderColor: theme.colors.borderDefault,
						}}
						gap="md"
					>
						<Stack direction="horizontal" align="center" gap="sm">
							<Text size="lg">📱</Text>
							<Stack gap={0} flex>
								<Text weight="semibold" size="lg">
									Enable Contacts
								</Text>
								<Text size="sm" style={{ color: theme.colors.textSecondary }}>
									Find friends from your contacts
								</Text>
							</Stack>
						</Stack>
						<Button variant="primary" size="small" onPress={handleEnableContacts}>
							Enable Access
						</Button>
					</Stack>
				)}

				{/* Selected Count */}
				<Text size="lg" weight="medium" style={{ color: theme.colors.textSecondary }}>
					Selected ({selectedGuests.length})
				</Text>

				{/* Selected Guests List */}
				{selectedGuests.length > 0 ? (
					<FlatList
						data={selectedGuests}
						renderItem={({ item }) => (
							<InviteGuestItem
								id={item.id}
								name={item.name}
								profilePhotoUrl={item.profilePhotoUrl}
								details={item.isFromContacts ? item.phoneNumber : `@${item.username}`}
								onRemove={handleRemoveGuest}
							/>
						)}
						keyExtractor={(item) => item.id}
						scrollEnabled={false}
					/>
				) : (
					<Text size="base" style={{ color: theme.colors.textTertiary, textAlign: 'center' }}>
						No guests selected yet
					</Text>
				)}

				{/* Invite Button */}
				<Stack align="center">
					{selectedGuests.length > 0 && (
						<Button
							variant="primary"
							onPress={handleInvite}
							loading={loading}
							icon={{ name: 'send', library: 'feather' }}
						>
							Invite {selectedGuests.length} {selectedGuests.length === 1 ? 'Person' : 'People'}
						</Button>
					)}
				</Stack>
			</Stack>
		</BottomSheet>
	);
};

export default InvitePeopleModal;
