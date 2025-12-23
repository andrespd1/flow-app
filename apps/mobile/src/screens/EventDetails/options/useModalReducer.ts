import { useReducer, ReactElement } from 'react';
import { IconLibrary } from '@src/components';

export interface ModalState {
	height: number;
	icon?: { name: string; library?: IconLibrary };
	title?: string;
	description?: string | ReactElement;
	showCloseButton?: boolean;
}

export type ModalAction =
	| { type: 'SET_HEIGHT'; payload: number }
	| { type: 'SET_ICON'; payload: { name: string; library?: IconLibrary } }
	| { type: 'SET_TITLE'; payload: string }
	| { type: 'SET_DESCRIPTION'; payload: string | ReactElement }
	| { type: 'SET_SHOW_CLOSE_BUTTON'; payload: boolean }
	| { type: 'SET_ALL'; payload: Partial<ModalState> }
	| { type: 'RESET' };

const initialState: ModalState = {
	height: 0.4,
	icon: undefined,
	title: undefined,
	description: undefined,
	showCloseButton: undefined,
};

function modalReducer(state: ModalState, action: ModalAction): ModalState {
	switch (action.type) {
		case 'SET_HEIGHT':
			return { ...state, height: action.payload };
		case 'SET_ICON':
			return { ...state, icon: action.payload };
		case 'SET_TITLE':
			return { ...state, title: action.payload };
		case 'SET_DESCRIPTION':
			return { ...state, description: action.payload };
		case 'SET_SHOW_CLOSE_BUTTON':
			return { ...state, showCloseButton: action.payload };
		case 'SET_ALL':
			return { ...state, ...action.payload };
		case 'RESET':
			return initialState;
		default:
			return state;
	}
}

export function useModalReducer() {
	return useReducer(modalReducer, initialState);
}
