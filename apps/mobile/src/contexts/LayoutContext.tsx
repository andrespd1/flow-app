import React, { createContext, useMemo, useState } from 'react';
import Navbar from '@src/components/Navbar';
import ScreenOptions, { OnGoBackProps } from '@src/components/ScreenOptions';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '@src/navigation/AppNavigator';
import { useTheme } from '@src/theme';

export interface TitleConfig {
	customText?: string;
	isLoading?: boolean;
}

// Define the context type
export interface LayoutContextType {
	setOnGoBack: (onGoBack: OnGoBackProps | null) => void;
	setTitle: (title: TitleConfig | null) => void;
}

interface LayoutProviderProps {
	children: React.ReactNode;
	currentRoute: keyof RootStackParamList | null;
	previousRoute: keyof RootStackParamList | null;
}

const HIDE_LAYOUT_FROM = new Set<keyof RootStackParamList | null>([
	'Welcome',
	'Auth',
	'ValidateOtp',
	'CompleteProfile',
	'TermsConditions',
]);

const HIDE_ONLY_NAVBAR_FROM = new Set<keyof RootStackParamList | null>(['CreateEvent']);
const HIDE_ONLY_SCREEN_OPTIONS_FROM = new Set<keyof RootStackParamList | null>([]);
const NO_GO_BACK_FROM = new Set<keyof RootStackParamList | null>([
	'Welcome',
	'Auth',
	'ValidateOtp',
	'CompleteProfile',
	'TermsConditions',
]);

// Create the context
export const LayoutContext = createContext<LayoutContextType | null>(null);

const LayoutProvider = ({ children, currentRoute, previousRoute }: LayoutProviderProps) => {
	const insets = useSafeAreaInsets();
	const { theme } = useTheme();

	const hideFromFlags = useMemo(() => {
		return {
			both: HIDE_LAYOUT_FROM.has(currentRoute),
			navbar: HIDE_ONLY_NAVBAR_FROM.has(currentRoute),
			screenOptions: HIDE_ONLY_SCREEN_OPTIONS_FROM.has(currentRoute),
		};
	}, [currentRoute]);

	const shouldGoBack = useMemo(() => !NO_GO_BACK_FROM.has(previousRoute), [previousRoute, currentRoute]);

	const [onGoBack, setOnGoBack] = useState<OnGoBackProps | null>(null);
	const [titleConfig, setTitleConfig] = useState<TitleConfig | null>(null);

	/**
	 * IMPORTANT: Unexpected behavior Prevention
	 *
	 * The setOnGoBack and setTitle functions MUST be cleaned up when the
	 * component that uses them unmounts. Without cleanup, stale callbacks
	 * and configuration will persist, causing unexpected behavior.
	 *
	 * @example
	 * useEffect(() => {
	 *   setOnGoBack({ hide: true });
	 *   setTitle({ text: "Custom Title" });
	 *
	 *   // Cleanup on unmount
	 *   return () => {
	 *     setOnGoBack(null);
	 *     setTitle(null);
	 *   };
	 * }, []);
	 */
	const contextValue: LayoutContextType = useMemo(
		() => ({
			setOnGoBack,
			setTitle: setTitleConfig,
		}),
		[currentRoute, previousRoute],
	);

	return (
		<LayoutContext.Provider value={contextValue}>
			<View style={{ flex: 1, flexDirection: 'column', backgroundColor: theme.colors.background }}>
				{!(hideFromFlags.both || hideFromFlags.screenOptions) && (
					<View style={{ paddingRight: insets.right, paddingLeft: insets.left, paddingTop: insets.top }}>
						<ScreenOptions
							title={currentRoute as string}
							titleConfig={titleConfig ?? undefined}
							shouldGoBack={shouldGoBack}
							onGoBack={onGoBack}
						/>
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
