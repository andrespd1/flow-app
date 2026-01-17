export interface NotificationToSend {
	eventId: string | null;
	user: {
		id: string;
		language: string | null;
		pushTokens: {
			token: string;
		}[];
	};
	id: string;
	title: string;
	body: string;
	data: any;
}
