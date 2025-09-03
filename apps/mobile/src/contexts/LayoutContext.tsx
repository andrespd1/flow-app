import React, { createContext, useContext, useMemo, useState } from 'react';
import Navbar from '@src/components/Navbar';
import ScreenOptions from '@src/components/ScreenOptions';
import { View, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '@src/navigation/AppNavigator';

// Define the context type
interface LayoutContextType {
	currentRoute: keyof RootStackParamList | null;
	hideLayout: boolean;
	hideNavbar: boolean;
	hideScreenOptions: boolean;
	shouldGoBack: boolean;
	enableScrolling: boolean;
	setEnableScrolling: (enabled: boolean) => void;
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

const HIDE_ONLY_NAVBAR_FROM: Array<keyof RootStackParamList | null> = [];
const HIDE_ONLY_SCREEN_OPTIONS_FROM: Array<keyof RootStackParamList | null> = [];
const NO_GO_BACK_FROM: Array<keyof RootStackParamList | null> = [
	'Welcome',
	'Auth',
	'ValidateOtp',
	'CompleteProfile',
	'TermsConditions',
];

// Create the context
const LayoutContext = createContext<LayoutContextType | null>(null);

// Custom hook to use the layout context
export const useLayout = (): LayoutContextType => {
	const context = useContext(LayoutContext);
	if (!context) {
		throw new Error('useLayout must be used within a LayoutProvider');
	}
	return context;
};

const LayoutProvider = ({ children, currentRoute, previousRoute }: LayoutProviderProps) => {
	const insets = useSafeAreaInsets();

	// Only local state needed for layout control
	const [enableScrolling, setEnableScrolling] = useState<boolean>(false);

	const hideFromFlags = useMemo(() => {
		return {
			both: HIDE_LAYOUT_FROM.includes(currentRoute),
			navbar: HIDE_ONLY_NAVBAR_FROM.includes(currentRoute),
			screenOptions: HIDE_ONLY_SCREEN_OPTIONS_FROM.includes(currentRoute),
		};
	}, [currentRoute]);

	const shouldGoBack = useMemo(() => NO_GO_BACK_FROM.includes(previousRoute), [previousRoute]);

	const contextValue: LayoutContextType = useMemo(
		() => ({
			currentRoute,
			hideLayout: hideFromFlags.both,
			hideNavbar: hideFromFlags.navbar,
			hideScreenOptions: hideFromFlags.screenOptions,
			shouldGoBack: shouldGoBack,
			enableScrolling,
			setEnableScrolling,
		}),
		[currentRoute, enableScrolling],
	);

	return (
		<LayoutContext.Provider value={contextValue}>
			<View style={{ flex: 1, flexDirection: 'column' }}>
				{!(hideFromFlags.both || hideFromFlags.screenOptions) && (
					<View style={{ paddingRight: insets.right, paddingLeft: insets.left, paddingTop: insets.top }}>
						<ScreenOptions title={currentRoute as string} shouldGoBack={shouldGoBack} />
					</View>
				)}
				{enableScrolling ? (
					<ScrollView
						horizontal={false}
						showsVerticalScrollIndicator={false}
						showsHorizontalScrollIndicator={false}
						style={{ flex: 1 }}
						contentContainerStyle={{ flexGrow: 1 }}
					>
						{children}
					</ScrollView>
				) : (
					<View style={{ flex: 1 }}>{children}</View>
				)}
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
