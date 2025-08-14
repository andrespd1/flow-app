import { View, ViewStyle } from 'react-native';
import {
	MaterialIcons,
	MaterialCommunityIcons,
	Ionicons,
	FontAwesome,
	FontAwesome5,
	AntDesign,
	Entypo,
	EvilIcons,
	Feather,
	Foundation,
	Octicons,
	SimpleLineIcons,
	Zocial,
} from '@expo/vector-icons';
import { useTheme } from '@src/theme';

// Constants outside component
const ICON_SIZES = {
	xs: 12,
	sm: 16,
	md: 20,
	lg: 24,
	xl: 28,
	'2xl': 32,
	'3xl': 36,
	'4xl': 40,
} as const;

export type IconSize = keyof typeof ICON_SIZES;

type IconLibrary =
	| 'material'
	| 'material-community'
	| 'ionicons'
	| 'fontawesome'
	| 'fontawesome5'
	| 'antdesign'
	| 'entypo'
	| 'evilicons'
	| 'feather'
	| 'foundation'
	| 'octicons'
	| 'simpleline'
	| 'zocial';

interface CircleProps {
	/** Circle size using theme scale or custom number (defaults to icon size + padding) */
	size?: IconSize | number;
	/** Circle background color */
	color?: string;
	/** Whether to enable circle (can be boolean true for defaults or object for customization) */
	enabled?: boolean;
}

interface IconProps {
	/** Icon name from the specified library */
	name: string;
	/** Icon library to use */
	library?: IconLibrary;
	/** Icon size using theme scale or custom number */
	size?: IconSize | number;
	/** Icon color - uses theme colors if not specified */
	color?: string;
	/** Circle configuration - can be boolean true for defaults or object for customization */
	circle?: boolean | CircleProps;
	/** Debug mode to show component boundaries */
	debug?: boolean;
	/** Custom style override */
	style?: ViewStyle;
}

export const Icon = ({
	name,
	library = 'material-community',
	size = 'md',
	color,
	circle,
	debug = false,
	style,
}: IconProps) => {
	const { theme } = useTheme();

	// Determine icon size
	const iconSize = typeof size === 'number' ? size : ICON_SIZES[size];

	// Use theme text color if no color specified
	const iconColor = color || theme.colors.textOnBackground;

	// Parse circle configuration
	const isCircleEnabled = Boolean(circle);
	const circleConfig = typeof circle === 'object' ? circle : {};
	
	// Calculate circle dimensions
	const getCircleRadius = () => {
		if (!isCircleEnabled) return 0;
		
		if (typeof circleConfig.size === 'number') {
			return circleConfig.size / 2;
		}
		
		if (circleConfig.size) {
			return ICON_SIZES[circleConfig.size] / 2;
		}
		
		const defaultCircleSize = iconSize + 16; // Add padding around icon
		return defaultCircleSize / 2;
	};
	
	const circleRadius = getCircleRadius();
	const circleBgColor = circleConfig.color || theme.colors.background;

	// Debug style
	const debugStyle = debug
		? {
				borderWidth: 1,
				borderColor: '#00FFFF', // Cyan for Icon
				borderStyle: 'dashed' as const,
		  }
		: {};

	// Circle container style
	const circleStyle: ViewStyle = isCircleEnabled ? {
		width: circleRadius * 2,
		height: circleRadius * 2,
		borderRadius: circleRadius,
		backgroundColor: circleBgColor,
		alignItems: 'center',
		justifyContent: 'center',
		...debugStyle,
	} : debugStyle;

	// Select the appropriate icon component
	const getIconComponent = () => {
		const iconProps = {
			name: name as any,
			size: iconSize,
			color: iconColor,
		};

		switch (library) {
			case 'material':
				return <MaterialIcons {...iconProps} />;
			case 'material-community':
				return <MaterialCommunityIcons {...iconProps} />;
			case 'ionicons':
				return <Ionicons {...iconProps} />;
			case 'fontawesome':
				return <FontAwesome {...iconProps} />;
			case 'fontawesome5':
				return <FontAwesome5 {...iconProps} />;
			case 'antdesign':
				return <AntDesign {...iconProps} />;
			case 'entypo':
				return <Entypo {...iconProps} />;
			case 'evilicons':
				return <EvilIcons {...iconProps} />;
			case 'feather':
				return <Feather {...iconProps} />;
			case 'foundation':
				return <Foundation {...iconProps} />;
			case 'octicons':
				return <Octicons {...iconProps} />;
			case 'simpleline':
				return <SimpleLineIcons {...iconProps} />;
			case 'zocial':
				return <Zocial {...iconProps} />;
			default:
				return <MaterialCommunityIcons {...iconProps} />;
		}
	};

	const iconComponent = getIconComponent();

	// Return icon with or without circle wrapper
	if (isCircleEnabled) {
		return (
			<View style={[circleStyle, style]}>
				{iconComponent}
			</View>
		);
	}

	return (
		<View style={[circleStyle, style]}>
			{iconComponent}
		</View>
	);
};
