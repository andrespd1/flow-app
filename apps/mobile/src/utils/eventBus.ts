type EventCreatedListener = () => void;

const eventCreatedListeners = new Set<EventCreatedListener>();

export const emitEventCreated = () => {
	for (const listener of eventCreatedListeners) {
		listener();
	}
};

export const subscribeToEventCreated = (listener: EventCreatedListener) => {
	eventCreatedListeners.add(listener);

	return () => {
		eventCreatedListeners.delete(listener);
	};
};
