import React, { createContext, useMemo } from 'react';

// Define the context type
export interface CreateEventContextType {
	goToStep: (stepIndex: number) => void;
	currentStepIndex: number;
}

interface CreateEventProviderProps {
	children: React.ReactNode;
	currentStepIndex: number;
	onStepChange: (stepIndex: number) => void;
}

// Create the context
export const CreateEventContext = createContext<CreateEventContextType | null>(null);

const CreateEventProvider = ({ children, currentStepIndex, onStepChange }: CreateEventProviderProps) => {
	const contextValue: CreateEventContextType = useMemo(
		() => ({
			goToStep: onStepChange,
			currentStepIndex,
		}),
		[currentStepIndex, onStepChange],
	);

	return <CreateEventContext.Provider value={contextValue}>{children}</CreateEventContext.Provider>;
};

export default CreateEventProvider;
