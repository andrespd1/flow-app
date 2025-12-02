interface PhotoSubmission {
	id: string;
	url: string;
	submittedBy: string;
	submittedAt: string;
}

interface Participant {
	userId: string;
	name?: string;
	profilePictureUrl: string;
}

export interface PhotoPrompt {
	id: string;
	title: string;
	participants: Participant[];
	thumbnails?: PhotoSubmission[];
	assignedToUserId: string;
	createdAt: string;
}

export interface GetActiveGalleryResponse {
	photoPrompts: PhotoPrompt[];
}

// Mock current user ID
export const MOCK_CURRENT_USER_ID = 'user-123';

// Mock data simulating API response
export const mockActiveGalleryData: GetActiveGalleryResponse = {
	photoPrompts: [
		{
			id: 'prompt-1',
			title: 'Take a picture with the ping pong ball just mid air',
			participants: [
				{
					userId: 'user-123',
					name: 'Pablo Matiz',
					profilePictureUrl: '',
				},
				{
					userId: 'user-456',
					name: 'Ana Maria',
					profilePictureUrl: '',
				},
				{
					userId: 'user-789',
					name: 'Carlos Peña',
					profilePictureUrl: '',
				},
				{
					userId: 'user-012',
					name: 'Maria Rivera',
					profilePictureUrl: '',
				},
			],
			thumbnails: [
				{
					id: 'thumb-1',
					url: 'https://storage.googleapis.com/flow-users-profile-pictures/assets/front.jpeg',
					submittedBy: 'user-123',
					submittedAt: '2024-01-15T10:30:00Z',
				},
				{
					id: 'thumb-2',
					url: 'https://storage.googleapis.com/flow-users-profile-pictures/assets/rear.jpg',
					submittedBy: 'user-456',
					submittedAt: '2024-01-15T10:35:00Z',
				},
				{
					id: 'thumb-3',
					url: 'https://storage.googleapis.com/flow-users-profile-pictures/assets/front.jpeg',
					submittedBy: 'user-789',
					submittedAt: '2024-01-15T10:40:00Z',
				},
			],
			assignedToUserId: 'user-123',
			createdAt: '2024-01-15T09:00:00Z',
		},
		{
			id: 'prompt-2',
			title: 'Everyone jumping at the same time',
			participants: [
				{
					userId: 'user-123',
					name: 'Pablo Matiz',
					profilePictureUrl: '',
				},
				{
					userId: 'user-345',
					name: 'John',
					profilePictureUrl: '',
				},
				{
					userId: 'user-678',
					name: 'Jane',
					profilePictureUrl: '',
				},
			],
			assignedToUserId: 'user-123',
			createdAt: '2024-01-15T09:15:00Z',
		},
		{
			id: 'prompt-3',
			title: 'Everyone jumping at the same time',
			participants: [
				{
					userId: 'user-345',
					name: 'John',
					profilePictureUrl: '',
				},
				{
					userId: 'user-678',
					name: 'Jane',
					profilePictureUrl: '',
				},
			],
			assignedToUserId: 'user-345',
			createdAt: '2024-01-15T09:20:00Z',
		},
	],
};
