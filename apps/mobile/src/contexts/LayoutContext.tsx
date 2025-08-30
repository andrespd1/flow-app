import React, { createContext, useContext, useMemo, useState } from 'react';
import Navbar from '@src/components/Navbar';
import ScreenOptions from '@src/components/ScreenOptions';
import { View, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '@src/navigation/AppNavigator';

// Define the context type
interface LayoutContextType {
	currentRoute: keyof RootStackParamList | null;
	showNavbar: boolean;
	showScreenOptions: boolean;
	excludedRoutes: Array<keyof RootStackParamList>;
	enableScrolling: boolean;
	setEnableScrolling: (enabled: boolean) => void;
}

interface LayoutProviderProps {
	children: React.ReactNode;
	currentRoute: keyof RootStackParamList | null;
}

const EXCLUDED_FROM_BOTH: Array<keyof RootStackParamList> = [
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

const LayoutProvider = ({ children, currentRoute }: LayoutProviderProps) => {
	const insets = useSafeAreaInsets();

	// Only local state needed for layout control
	const [enableScrolling, setEnableScrolling] = useState<boolean>(false);

	const isExcluded = useMemo(() => currentRoute && EXCLUDED_FROM_BOTH.includes(currentRoute), [currentRoute]);

	const contextValue: LayoutContextType = useMemo(
		() => ({
			currentRoute,
			showNavbar: !isExcluded,
			showScreenOptions: !isExcluded,
			excludedRoutes: EXCLUDED_FROM_BOTH,
			enableScrolling,
			setEnableScrolling,
		}),
		[currentRoute, isExcluded, enableScrolling],
	);

	return (
		<LayoutContext.Provider value={contextValue}>
			<View style={{ flex: 1, flexDirection: 'column' }}>
				{!isExcluded && (
					<View style={{ paddingRight: insets.right, paddingLeft: insets.left, paddingTop: insets.top }}>
						<ScreenOptions title={currentRoute as string} />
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
				{!isExcluded && currentRoute && (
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
