import { useContext } from 'react';
import { LayoutContext, LayoutContextType } from '@src/contexts/LayoutContext';

// Custom hook to use the layout context
export const useLayout = (): LayoutContextType => {
	const context = useContext(LayoutContext);
	if (!context) {
		throw new Error('useLayout must be used within a LayoutProvider');
	}
	return context;
};