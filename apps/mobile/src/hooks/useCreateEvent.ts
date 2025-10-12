import { useContext } from 'react';
import { CreateEventContext, CreateEventContextType } from '@src/contexts/CreateEventContext';

// Custom hook to use the create event context
export const useCreateEvent = (): CreateEventContextType => {
	const context = useContext(CreateEventContext);
	if (!context) {
		throw new Error('useCreateEvent must be used within a CreateEventProvider');
	}
	return context;
};
