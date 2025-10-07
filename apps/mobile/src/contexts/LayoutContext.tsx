import React, { createContext, useMemo, useState } from 'react';
import Navbar from '@src/components/Navbar';
import ScreenOptions, { OnGoBackProps } from '@src/components/ScreenOptions';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '@src/navigation/AppNavigator';
import { useTheme } from '@src/theme';

// Define the context type
export interface LayoutContextType {
	setOnGoBack: (onGoBack: OnGoBackProps | null) => void;
}

interface LayoutProviderProps {
	children: React.ReactNode;
	currentRoute: keyof RootStackParamList | null;
	previousRoute: keyof RootStackParamList | null;
}

const HIDE_LAYOUT_FROM: Array<keyof RootStackParamList | null> = [
	'Welcome',
	'Auth',
	'ValidateOtp',
	'CompleteProfile',
	'TermsConditions',
];

const HIDE_ONLY_NAVBAR_FROM: Array<keyof RootStackParamList | null> = ['CreateEvent'];
const HIDE_ONLY_SCREEN_OPTIONS_FROM: Array<keyof RootStackParamList | null> = [];
const NO_GO_BACK_FROM: Array<keyof RootStackParamList | null> = [
	'Welcome',
	'Auth',
	'ValidateOtp',
	'CompleteProfile',
	'TermsConditions',
];

// Create the context
export const LayoutContext = createContext<LayoutContextType | null>(null);

const LayoutProvider = ({ children, currentRoute, previousRoute }: LayoutProviderProps) => {
	const insets = useSafeAreaInsets();
	const { theme } = useTheme();


	const hideFromFlags = useMemo(() => {
		return {
			both: HIDE_LAYOUT_FROM.includes(currentRoute),
			navbar: HIDE_ONLY_NAVBAR_FROM.includes(currentRoute),
			screenOptions: HIDE_ONLY_SCREEN_OPTIONS_FROM.includes(currentRoute),
		};
	}, [currentRoute]);

	const shouldGoBack = useMemo(() => !NO_GO_BACK_FROM.includes(previousRoute), [previousRoute, currentRoute]);

	const [onGoBack, setOnGoBack] = useState<OnGoBackProps | null>(null);

	const contextValue: LayoutContextType = useMemo(
		() => ({
			setOnGoBack,
		}),
		[currentRoute, previousRoute],
	);

	return (
		<LayoutContext.Provider value={contextValue}>
			<View style={{ flex: 1, flexDirection: 'column', backgroundColor: theme.colors.background }}>
				{!(hideFromFlags.both || hideFromFlags.screenOptions) && (
					<View style={{ paddingRight: insets.right, paddingLeft: insets.left, paddingTop: insets.top }}>
						<ScreenOptions title={currentRoute as string} shouldGoBack={shouldGoBack} onGoBack={onGoBack} />
					</View>
				)}
				{children}
				{!(hideFromFlags.both || hideFromFlags.navbar) && currentRoute && (
					<View
						style={{
							paddingBottom: insets.bottom,
							paddingLeft: insets.left,
							paddingRight: insets.right,
						}}
					>
						<Navbar currentRoute={currentRoute} />
					</View>
				)}
			</View>
		</LayoutContext.Provider>
	);
};

export default LayoutProvider;
